(function () {
  "use strict";

  var PRODUCTION_HOSTS = { "howtogetsushi.com": 1, "www.howtogetsushi.com": 1 };
  var host = "";
  try {
    host = location.hostname || "";
  } catch (e) {
    host = "";
  }
  var isProduction = PRODUCTION_HOSTS[host] === 1;
  var started = false;
  var completed = false;

  function randomHex(bytes) {
    try {
      var buf = new Uint8Array(bytes);
      window.crypto.getRandomValues(buf);
      var out = "";
      for (var i = 0; i < buf.length; i += 1) {
        out += ("0" + buf[i].toString(16)).slice(-2);
      }
      return out;
    } catch (e) {
      return "";
    }
  }

  // Per page load only: never stored in a cookie, sessionStorage or localStorage.
  var attemptId = randomHex(8);

  function attemptProps() {
    return attemptId ? { attempt_id: attemptId } : {};
  }

  function pagePath() {
    try {
      return location.pathname || "/";
    } catch (e) {
      return "/";
    }
  }

  function appendScript(src, attrs) {
    var el = document.createElement("script");
    el.src = src;
    el.async = true;
    if (attrs) {
      for (var key in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, key)) {
          el.setAttribute(key, attrs[key]);
        }
      }
    }
    document.head.appendChild(el);
    return el;
  }

  function loadAnalyticsTags() {
    if (!isProduction || typeof fetch !== "function") return Promise.resolve();
    return fetch("/site-config.json", { credentials: "omit" })
      .then(function (response) {
        if (!response.ok) throw new Error("site-config");
        return response.json();
      })
      .then(function (siteConfig) {
        var tags = (siteConfig && siteConfig.analyticsTags) || {};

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
  }

  function __siteEvent(name, props) {
    if (typeof name !== "string" || !/^[a-z][a-z0-9_]{1,39}$/.test(name)) return;
    var payload = props && typeof props === "object" ? props : {};
    var path = pagePath();
    var occurredAt = new Date().toISOString();

    try {
      window.__shipsiteEvents = window.__shipsiteEvents || [];
      window.__shipsiteEvents.push({ name: name, path: path, at: occurredAt });
    } catch (e) {}

    try {
      if (typeof window.gtag === "function") window.gtag("event", name, payload);
    } catch (e) {}

    try {
      if (typeof window.plausible === "function") window.plausible(name, { props: payload });
    } catch (e) {}

    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);

    try {
      var body = JSON.stringify({ name: name, path: path, props: payload, occurred_at: occurredAt });
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon("/api/_site/events", blob)) return;
      }
      fetch("/api/_site/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true
      })
        .then(function (response) {
          if (response.body && response.body.cancel) response.body.cancel();
        })
        .catch(function () {});
    } catch (e) {}
  }

  function reportPageView() {
    var props = {};
    var entrance = true;

    try {
      var nav = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
      if (nav && nav.type === "reload") entrance = false;
    } catch (e) {}

    try {
      var referrer = document.referrer || "";
      if (referrer) {
        var referrerHost = "";
        try {
          referrerHost = new URL(referrer).hostname;
        } catch (e) {
          referrerHost = "";
        }
        if (referrerHost && referrerHost !== host) {
          props.referrer = referrerHost;
        } else {
          entrance = false;
        }
      }
    } catch (e) {}

    try {
      var utm = new URL(location.href).searchParams.get("utm_source");
      if (utm) props.utm_source = utm.slice(0, 60);
    } catch (e) {}

    props.entrance = entrance;
    __siteEvent("page_view", props);
  }

  function onSiteAnalyticsEvent(event) {
    var detail = (event && event.detail) || {};
    var name = detail.event;

    if (name === "visit") return;

    if (name === "tool_used") {
      if (started) return;
      started = true;
      __siteEvent("task_start", attemptProps());
      return;
    }

    if (name === "result_received") {
      if (!started || completed) return;
      completed = true;
      __siteEvent("task_complete", attemptProps());
      return;
    }

    if (name === "export") {
      var props = attemptProps();
      if (typeof detail.method === "string") props.method = detail.method.slice(0, 20);
      __siteEvent("export", props);
    }
  }

  function watchResult() {
    if (typeof window.MutationObserver !== "function") return;
    var target = document.getElementById("result-context");
    if (!target) return;
    var observer = new MutationObserver(function () {
      if (!started || completed) return;
      completed = true;
      observer.disconnect();
      __siteEvent("task_complete", attemptProps());
    });
    observer.observe(target, { childList: true, characterData: true, subtree: true });
  }

  try {
    window.__siteEvent = __siteEvent;
    document.addEventListener("howsushi-analytics", onSiteAnalyticsEvent);
    loadAnalyticsTags().then(function () {
      watchResult();
      reportPageView();
    });
  } catch (e) {
    try {
      reportPageView();
    } catch (err) {}
  }
})();
