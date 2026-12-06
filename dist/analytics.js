/*
 * Production analytics loader.
 *
 * Runs only on the production hosts (howtogetsushi.com and
 * www.howtogetsushi.com), so previews, staging and localhost are never
 * instrumented.
 *
 * Every vendor id lives in /site-config.json under "analyticsTags". Shipsite
 * keeps that file current from the owner's settings, so an id change never
 * needs a code change. A tag is loaded only when its key is present.
 */
(function () {
  "use strict";

  var PRODUCTION_HOSTS = ["howtogetsushi.com", "www.howtogetsushi.com"];
  var CONFIG_PATH = "/site-config.json";

  function isProductionHost() {
    var host = String(window.location.hostname || "").toLowerCase();
    for (var i = 0; i < PRODUCTION_HOSTS.length; i += 1) {
      if (host === PRODUCTION_HOSTS[i]) {
        return true;
      }
    }
    return false;
  }

  function appendScript(attributes) {
    var script = document.createElement("script");
    script.async = true;
    Object.keys(attributes).forEach(function (name) {
      var value = attributes[name];
      if (!value) {
        return;
      }
      if (name === "src") {
        script.src = value;
      } else {
        script.setAttribute(name, value);
      }
    });
    (document.head || document.documentElement).appendChild(script);
  }

  function loadGa4(measurementId) {
    if (!measurementId) {
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", measurementId);
    appendScript({
      src: "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId)
    });
  }

  function loadClarity(projectId) {
    if (!projectId) {
      return;
    }
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    appendScript({
      src: "https://www.clarity.ms/tag/" + encodeURIComponent(projectId)
    });
  }

  function loadGtm(containerId) {
    if (!containerId) {
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    appendScript({
      src: "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(containerId)
    });
  }

  function loadCloudflare(token) {
    if (!token) {
      return;
    }
    appendScript({
      src: "https://static.cloudflareinsights.com/beacon.min.js",
      "data-cf-beacon": JSON.stringify({ token: token })
    });
  }

  function loadPlausible(plausible) {
    if (!plausible || !plausible.src) {
      return;
    }
    var attributes = { src: plausible.src };
    if (plausible.domain) {
      attributes["data-domain"] = plausible.domain;
    }
    appendScript(attributes);
  }

  function loadTags(tags) {
    loadGa4(tags.ga4);
    loadClarity(tags.clarity);
    loadGtm(tags.gtm);
    loadCloudflare(tags.cloudflare);
    loadPlausible(tags.plausible);
  }

  function init() {
    if (!isProductionHost()) {
      return;
    }

    window
      .fetch(CONFIG_PATH, { credentials: "same-origin" })
      .then(function (response) {
        if (!response || !response.ok) {
          throw new Error("site config unavailable");
        }
        return response.json();
      })
      .then(function (siteConfig) {
        var analyticsTags = (siteConfig && siteConfig.analyticsTags) || {};
        loadTags(analyticsTags);
      })
      .catch(function () {
        /* Analytics must never break the page. */
      });
  }

  init();
})();
