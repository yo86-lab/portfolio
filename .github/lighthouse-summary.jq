def median: sort | .[length / 2 | floor];
def kilobytes: . / 1000 | round;
def score(name): map(.categories[name].score) | median * 100 | round;
def value(name): map(.audits[name].numericValue) | median;
def size(type):
  map(.audits["resource-summary"].details.items[] | select(.resourceType == type) | .transferSize)
  | median | kilobytes;

["Page", "Perf", "A11y", "Best practices", "SEO", "LCP", "TBT", "CLS", "JS", "Images", "Fonts", "Total"],
["---", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:"],
(
  group_by(.requestedUrl)[]
  | [
      (.[0].requestedUrl | sub("^https?://[^/]+"; "")),
      score("performance"), score("accessibility"), score("best-practices"), score("seo"),
      "\(value("largest-contentful-paint") | round) ms",
      "\(value("total-blocking-time") | round) ms",
      (value("cumulative-layout-shift") * 1000 | round / 1000),
      size("script"), size("image"), size("font"), size("total")
    ]
)
| "| " + (map(tostring) | join(" | ")) + " |"
