(function () {
  var host = "";
  try {
    host = location.hostname;
  } catch (e) {
    return;
  }
  if (host !== "howtogetsushi.com" && host !== "www.howtogetsushi.com") return;

  function appendScript(src, attrs) {
    var el = document.createElement("script");
    el.src = src;
    el.async = true;
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        el.setAttribute(key, attrs[key]);
      });
    }
    document.head.appendChild(el);
    return el;
  }

  fetch("/site-config.json")
    .then(function (res) {
      if (!res.ok) throw new Error("config");
      return res.json();
    })
    .then(function (config) {
      var tags = config && config.analyticsTags;
      if (!tags) return;

      if (tags.ga4) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
          window.dataLayer.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", tags.ga4);
        appendScript("https://www.googletagmanager.com/gtag/js?id=" + tags.ga4);
      }

      if (tags.clarity) {
        window.clarity = window.clarity || function () {
          (window.clarity.q = window.clarity.q || []).push(arguments);
        };
        appendScript("https://www.clarity.ms/tag/" + tags.clarity);
      }

      if (tags.gtm) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        appendScript("https://www.googletagmanager.com/gtm.js?id=" + tags.gtm);
      }

      if (tags.cloudflare) {
        appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
          "data-cf-beacon": JSON.stringify({ token: tags.cloudflare })
        });
      }

      if (tags.plausible && tags.plausible.src && tags.plausible.domain) {
        appendScript(tags.plausible.src, { "data-domain": tags.plausible.domain });
      }
    })
    .catch(function () {});
})();
