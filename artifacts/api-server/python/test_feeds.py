"""Cache regression checks without contacting third-party services."""
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import feeds


class FeedRefreshTests(unittest.TestCase):
    def setUp(self):
        feeds._cache.clear()
        feeds._metadata_cache.clear()
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.cache_patch = patch.object(feeds, "CACHE_DIR", Path(self.directory.name))
        self.cache_patch.start()
        self.addCleanup(self.cache_patch.stop)

    def test_github_pins_expire_after_one_minute(self):
        loader = Mock(side_effect=[{"projects": ["old"]}, {"projects": ["new"]}])
        with patch.object(feeds.time, "time", return_value=1000):
            feeds.cached_feed("GitHub", loader)
        with patch.object(feeds.time, "time", return_value=1059):
            self.assertEqual(feeds.cached_feed("GitHub", loader)[0]["projects"], ["old"])
        with patch.object(feeds.time, "time", return_value=1061):
            self.assertEqual(feeds.cached_feed("GitHub", loader)[0]["projects"], ["new"])
        self.assertEqual(loader.call_count, 2)

    def test_credly_keeps_longer_cache(self):
        loader = Mock(return_value={"badges": []})
        with patch.object(feeds.time, "time", return_value=1000):
            feeds.cached_feed("Credly", loader)
        with patch.object(feeds.time, "time", return_value=1061):
            feeds.cached_feed("Credly", loader)
        loader.assert_called_once()

    def test_repository_details_do_not_refetch_with_pins(self):
        with patch.object(feeds, "fetch", return_value={"name": "repo"}) as fetch:
            with patch.object(feeds.time, "time", return_value=1000):
                feeds.github_metadata("https://api.github.com/example")
            with patch.object(feeds.time, "time", return_value=1061):
                feeds.github_metadata("https://api.github.com/example")
            fetch.assert_called_once()

    def test_metadata_cache_is_bounded_and_expires(self):
        with patch.object(feeds, "fetch", return_value={"name": "repo"}):
            with patch.object(feeds.time, "time", return_value=1000):
                for i in range(feeds.METADATA_CACHE_LIMIT + 4):
                    feeds.github_metadata(f"https://api.github.com/example/{i}")
                self.assertEqual(len(feeds._metadata_cache), feeds.METADATA_CACHE_LIMIT)
                self.assertNotIn("https://api.github.com/example/0", feeds._metadata_cache)
            with patch.object(feeds.time, "time", return_value=1601):
                feeds.github_metadata("https://api.github.com/fresh")
                self.assertEqual(len(feeds._metadata_cache), 1)

    def test_outage_preserves_previous_data_and_backs_off(self):
        loader = Mock(side_effect=[{"projects": ["saved"]}, OSError("offline")])
        with patch.object(feeds.time, "time", return_value=1000):
            feeds.cached_feed("GitHub", loader)
        with patch.object(feeds.time, "time", return_value=1061):
            with self.assertLogs("portfolio.feeds", level="ERROR"):
                data, source = feeds.cached_feed("GitHub", loader)
            self.assertEqual(data["projects"], ["saved"])
            self.assertEqual(source["status"], "cached")
        with patch.object(feeds.time, "time", return_value=1070):
            feeds.cached_feed("GitHub", loader)
        self.assertEqual(loader.call_count, 2)


if __name__ == "__main__":
    unittest.main()
