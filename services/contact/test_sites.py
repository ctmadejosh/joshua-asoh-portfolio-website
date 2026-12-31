"""Unit tests for the Sites tab. DynamoDB and Google are replaced with fakes.

Run from the repo root:  python -m unittest discover -s services/contact -v
"""

import json
import os
import unittest
from datetime import datetime, timezone
from unittest import mock

os.environ.setdefault("OWNER_SUB", "owner-sub")
os.environ["SITES_TABLE_NAME"] = "test-sites"
os.environ["PUBLIC_STATS_TABLE_NAME"] = "test-public"

import admin  # noqa: E402
import sites  # noqa: E402
import status as public_api  # noqa: E402

NOW = datetime(2026, 12, 30, 15, 0, tzinfo=timezone.utc)
GOOGLE = {
    "GA_PROPERTY_ID": "123",
    "GCP_WIF_PROVIDER": "projects/1/locations/global/workloadIdentityPools/p/providers/x",
    "GA_SERVICE_ACCOUNT": "reader@example.iam.gserviceaccount.com",
}


class FakeTable:
    def __init__(self):
        self.items = {}

    def scan(self):
        return {"Items": list(self.items.values())}

    def put_item(self, Item):
        self.items[Item["host"]] = Item

    def delete_item(self, Key):
        self.items.pop(Key["host"], None)

    def get_item(self, Key):
        item = self.items.get(Key["host"])
        return {"Item": item} if item else {}


def call(route, sub="owner-sub", body=None, path=None):
    response = admin.handler(
        {
            "routeKey": route,
            "body": json.dumps(body) if body is not None else None,
            "pathParameters": path or {},
            "requestContext": {"authorizer": {"jwt": {"claims": {"sub": sub}}}},
        }
    )
    return response["statusCode"], json.loads(response["body"])


def site(host, **extra):
    return {"host": host, "name": "Demo", "note": "", "decision": "undecided", **extra}


class SitesListTest(unittest.TestCase):
    def setUp(self):
        self.table = FakeTable()
        sites._clients.update(table=self.table, public=FakeTable())

    def test_saves_and_lists_sorted(self):
        self.assertEqual(call("POST /sites", body={"sites": [site("b.juasoh.com"), site(" A.juasoh.com ")]})[0], 200)
        status, data = call("GET /sites")
        self.assertEqual(status, 200)
        self.assertEqual([s["host"] for s in data["sites"]], ["a.juasoh.com", "b.juasoh.com"])

    def test_one_bad_entry_saves_nothing(self):
        bad = ["evil.com", "a.juasoh.com.evil.com", "xjuasoh.com", "javascript:alert(1)//.juasoh.com", ""]
        for host in bad:
            status, _ = call("POST /sites", body={"sites": [site("ok.juasoh.com"), site(host)]})
            self.assertEqual(status, 400, host)
        self.assertEqual(self.table.items, {})

    def test_rejects_long_text_unknown_decisions_and_wrong_shapes(self):
        for entry in (site("a.juasoh.com", note="x" * 301), site("a.juasoh.com", decision="maybe"),
                      site("a.juasoh.com", name=5), "a.juasoh.com"):  # fmt: skip
            self.assertEqual(call("POST /sites", body={"sites": [entry]})[0], 400)
        for body in (None, {}, [], {"sites": []}, {"sites": "x"}):
            self.assertEqual(call("POST /sites", body=body)[0], 400)

    def test_delete(self):
        self.table.put_item(site("a.juasoh.com"))
        self.assertEqual(call("DELETE /sites/{host}", path={"host": "a.juasoh.com"})[0], 200)
        self.assertEqual(self.table.items, {})
        self.assertEqual(call("DELETE /sites/{host}", path={"host": "../x"})[0], 400)

    def test_every_route_requires_the_owner(self):
        self.table.put_item(site("a.juasoh.com"))
        for route in ("GET /sites", "POST /sites", "DELETE /sites/{host}", "GET /traffic"):
            status, data = call(route, sub="someone-else", path={"host": "a.juasoh.com"})
            self.assertEqual(status, 403)
            self.assertNotIn("sites", data)
        self.assertIn("a.juasoh.com", self.table.items)


def report(*rows):
    return {
        "metadata": {"timeZone": "America/New_York"},
        "rows": [
            {"dimensionValues": [{"value": d} for d in dims], "metricValues": [{"value": str(m)} for m in metrics]}
            for dims, metrics in rows
        ],
    }


REPORTS = [
    report(
        (["juasoh.com", "recent"], [100, 40, 50, 30]),
        (["www.juasoh.com", "recent"], [5, 2, 10, 10]),
        (["juasoh.com", "previous"], [50, 20, 25, 20]),
        (["demo.juasoh.com", "recent"], [7, 3, 4, 4]),
        (["juasoh-com.translate.goog", "recent"], [9, 9, 9, 9]),
    ),
    report((["demo.juasoh.com", "20261230"], [4]), (["demo.juasoh.com", "20261203"], [3])),
    report(*[(["juasoh.com", f"/{n}"], [n]) for n in range(1, 8)], (["www.juasoh.com", "/7"], [1])),
    report((["juasoh.com", "linkedin"], [12])),
]


class FakeGoogleTest(unittest.TestCase):
    def setUp(self):
        sites._traffic_cache.clear()
        self.calls = []

        def fake_post(url, payload, token=None):
            self.calls.append((url, payload, token))
            if url.endswith("/v1/token"):
                return {"access_token": "federated"}
            if url.endswith(":generateAccessToken"):
                return {"accessToken": "ga-token"}
            return {"reports": REPORTS}

        for patcher in (
            mock.patch.object(sites, "_post", fake_post),
            mock.patch.object(sites, "_aws_proof", lambda provider: "proof"),
            mock.patch.dict(os.environ, GOOGLE),
        ):
            patcher.start()
            self.addCleanup(patcher.stop)


class TrafficTest(FakeGoogleTest):
    def test_not_connected_until_google_is_set_up(self):
        os.environ["GCP_WIF_PROVIDER"] = ""
        self.assertEqual(sites.get_traffic(NOW)[1]["connected"], False)
        self.assertEqual(self.calls, [])

    def test_splits_by_site_and_counts_www_with_the_main_site(self):
        data = sites.get_traffic(NOW)[1]["sites"]
        self.assertEqual(set(data), {"juasoh.com", "demo.juasoh.com"})
        main = data["juasoh.com"]
        self.assertEqual((main["views"], main["visitors"], main["previous_views"]), (105, 42, 50))
        self.assertEqual((main["visits"], main["engaged_visits"], main["previous_engaged_visits"]), (60, 40, 20))

    def test_daily_views_cover_every_day_oldest_first(self):
        daily = sites.get_traffic(NOW)[1]["sites"]["demo.juasoh.com"]["daily_views"]
        self.assertEqual((len(daily), daily[0], daily[-1], sum(daily)), (28, 3, 4, 7))

    def test_days_follow_the_property_time_zone(self):
        # 03:00 UTC on the 31st is still the 30th in New York.
        late = datetime(2026, 12, 31, 3, 0, tzinfo=timezone.utc)
        self.assertEqual(sites.get_traffic(late)[1]["sites"]["demo.juasoh.com"]["daily_views"][-1], 4)

    def test_top_pages_are_merged_sorted_and_capped(self):
        pages = sites.get_traffic(NOW)[1]["sites"]["juasoh.com"]["pages"]
        self.assertEqual([p["label"] for p in pages], ["/7", "/6", "/5", "/4", "/3"])
        self.assertEqual(pages[0]["count"], 8)

    def test_uses_each_token_once_and_caches(self):
        sites.get_traffic(NOW)
        sites.get_traffic(NOW)
        self.assertEqual([c[2] for c in self.calls], [None, "federated", "ga-token"])
        self.assertEqual(self.calls[1][1]["scope"], [sites.GA_SCOPE])

    def test_google_failure_is_a_plain_500(self):
        with mock.patch.object(sites, "_google_token", side_effect=RuntimeError("secret internals")):
            status, data = call("GET /traffic")
        self.assertEqual(status, 500)
        self.assertNotIn("secret", json.dumps(data))


class PublicStatsTest(FakeGoogleTest):
    """What anyone can read at GET /stats, end to end from the hourly run."""

    def setUp(self):
        super().setUp()
        self.list, self.public = FakeTable(), FakeTable()
        sites._clients.update(table=self.list, public=self.public)
        public_api._clients["stats"] = self.public
        public_api._cache.clear()

    def publish(self):
        public_api._cache.clear()
        return admin.handler({"task": "publish_stats"})

    def read(self, host=None):
        query = {"site": host} if host else None
        response = public_api.handler({"routeKey": "GET /stats", "queryStringParameters": query})
        return response["statusCode"], json.loads(response["body"])

    def test_lists_only_sites_this_repository_already_links_to(self):
        self.assertEqual(set(public_api.LISTED_SITES), sites.ALWAYS_PUBLIC)
        self.list.put_item(site("demo.juasoh.com", public_stats=True))
        with mock.patch.object(sites, "MIN_PUBLIC_VISITORS", 1):
            self.publish()
        _, data = self.read()
        self.assertEqual([(s["host"], s["visitors"], s["visits"]) for s in data["sites"]], [("juasoh.com", 42, 60)])
        self.assertEqual(self.read("demo.juasoh.com")[1]["sites"][0]["visitors"], 3)

    def test_a_site_that_is_not_public_looks_like_one_that_does_not_exist(self):
        self.list.put_item(site("demo.juasoh.com", decision="show"))
        with mock.patch.object(sites, "MIN_PUBLIC_VISITORS", 1):
            self.publish()
        self.assertEqual(self.read("demo.juasoh.com"), self.read("nothing-here.juasoh.com"))
        self.assertEqual(self.read("demo.juasoh.com")[0], 404)
        self.assertEqual(self.read("evil.com")[0], 404)

    def test_small_totals_are_not_published(self):
        self.list.put_item(site("demo.juasoh.com", public_stats=True))
        self.publish()
        self.assertEqual(self.read("demo.juasoh.com")[0], 404)

    def test_unticking_removes_the_numbers_at_once(self):
        with mock.patch.object(sites, "MIN_PUBLIC_VISITORS", 1):
            call("POST /sites", body={"sites": [site("demo.juasoh.com", public_stats=True)]})
            self.publish()
            self.assertEqual(self.read("demo.juasoh.com")[0], 200)
            call("POST /sites", body={"sites": [site("demo.juasoh.com", public_stats=False)]})
        self.assertEqual(self.read("demo.juasoh.com")[0], 404)

    def test_a_web_request_cannot_start_the_hourly_run(self):
        response = admin.handler({"task": "publish_stats", "requestContext": {}, "routeKey": "GET /traffic"})
        self.assertEqual(response["statusCode"], 403)
        self.assertEqual(self.public.items, {})

    def test_nothing_is_published_until_google_is_set_up(self):
        os.environ["GCP_WIF_PROVIDER"] = ""
        self.assertEqual(self.publish(), {"published": 0})


if __name__ == "__main__":
    unittest.main()
