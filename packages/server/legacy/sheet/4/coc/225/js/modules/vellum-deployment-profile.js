(function () {
    'use strict';

    var CACHE_KEY = 'vellumos_deployment_profile_v1';
    var DEFAULT_FEATURES = {
        vtt: true,
        dice: true,
        maps: true,
        rooms: true,
        media: true,
        files: true,
        apps: true
    };
    var GENERAL_FEATURES = {
        vtt: false,
        dice: false,
        maps: false,
        rooms: true,
        media: true,
        files: true,
        apps: true
    };
    var LEGACY_VTT_MANIFEST_PARTS = [
        '/apps/entropy-admin/',
        '/apps/player-rolls/',
        '/apps/d6-starwars/',
        '/apps/aliens-character-sheet-raster/',
        '/apps/rules-calculator/',
        '/apps/player-handouts/',
        '/apps/house-rules/',
        '/apps/player-sheets/',
        '/apps/initiative/',
        '/apps/game-commands/',
        '/apps/broadcast/',
        '/apps/monster-sheet/',
        '/apps/character-wizard/',
        '/apps/character-sheet/',
        '/apps/ttrpg-map/',
        '/apps/loop-sheet/',
        '/apps/hyborisk-t12-sheet/',
        '/apps/mutant-zero-sheet/',
        '/test-apps/keeper-handouts-manifest.json',
        '/test-apps/coc-calculator-manifest.json'
    ];

    function normalizeProfile(value) {
        var source = value && typeof value === 'object' ? value : {};
        var id = String(source.id || '').trim().toLowerCase() === 'general' ? 'general' : 'vtt';
        var featureDefaults = id === 'general' ? GENERAL_FEATURES : DEFAULT_FEATURES;
        var suppliedFeatures = source.features && typeof source.features === 'object'
            ? source.features
            : {};
        var features = {};
        Object.keys(featureDefaults).forEach(function (feature) {
            features[feature] = typeof suppliedFeatures[feature] === 'boolean'
                ? suppliedFeatures[feature]
                : featureDefaults[feature];
        });
        return {
            schema: 'tsim-deployment-profile-v1',
            version: 1,
            id: id,
            label: String(source.label || (id === 'general' ? 'General VellumOS' : 'VTT')),
            description: String(source.description || ''),
            defaultLaunchTarget: 'vellumos',
            vttFocused: id === 'vtt' && features.vtt === true,
            features: features,
            roleLabels: {
                administrator: String(
                    source.roleLabels && source.roleLabels.administrator
                        || (id === 'general' ? 'Administrator' : 'GM')
                ),
                user: String(
                    source.roleLabels && source.roleLabels.user
                        || (id === 'general' ? 'User' : 'Player')
                )
            }
        };
    }

    function readQueryProfile() {
        try {
            var value = String(
                new URLSearchParams(window.location.search || '').get('deployment_profile') || ''
            ).trim().toLowerCase();
            if (value === 'general' || value === 'vtt') return { id: value };
        } catch (e) { }
        return null;
    }

    function readCachedProfile() {
        try {
            var parsed = JSON.parse(window.localStorage.getItem(CACHE_KEY) || 'null');
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch (e) {
            return null;
        }
    }

    function cacheProfile(profile) {
        try {
            window.localStorage.setItem(CACHE_KEY, JSON.stringify(profile));
        } catch (e) { }
    }

    function ensureProfileStyle() {
        if (!window.document || document.getElementById('vellumDeploymentProfileStyle')) return;
        var style = document.createElement('style');
        style.id = 'vellumDeploymentProfileStyle';
        style.textContent =
            'html[data-deployment-profile="general"] [data-vellum-feature~="vtt"]{' +
            'display:none!important}' +
            'html:not([data-deployment-profile="general"]) [data-vellum-general-only="true"]{' +
            'display:none!important}';
        (document.head || document.documentElement).appendChild(style);
    }

    var activeProfile = normalizeProfile(
        window.VELLUM_DEPLOYMENT_PROFILE
        || readQueryProfile()
        || readCachedProfile()
        || { id: 'vtt' }
    );

    function applyProfile(profile, options) {
        activeProfile = normalizeProfile(profile);
        window.VELLUM_DEPLOYMENT_PROFILE = activeProfile;
        if (window.document && document.documentElement) {
            document.documentElement.setAttribute('data-deployment-profile', activeProfile.id);
        }
        if (window.document && document.body) {
            document.body.setAttribute('data-deployment-profile', activeProfile.id);
        }
        ensureProfileStyle();
        if (!options || options.cache !== false) cacheProfile(activeProfile);
        try {
            window.dispatchEvent(new CustomEvent('vellumDeploymentProfileChanged', {
                detail: activeProfile
            }));
        } catch (e) { }
        return activeProfile;
    }

    window.getVellumDeploymentProfile = function () {
        return activeProfile;
    };
    window.isVellumFeatureEnabled = function (feature) {
        var key = String(feature || '').trim();
        return !!key && activeProfile.features[key] === true;
    };
    window.isVellumAppSupportedByDeploymentProfile = function (app) {
        var source = app && typeof app === 'object' ? app : {};
        var profiles = Array.isArray(source.deploymentProfiles)
            ? source.deploymentProfiles.map(function (value) {
                return String(value || '').trim().toLowerCase();
            }).filter(Boolean)
            : [];
        if (!profiles.length) {
            var manifestUrl = String(source.manifestUrl || '').trim().toLowerCase().replace(/\\/g, '/');
            var legacyVttApp = LEGACY_VTT_MANIFEST_PARTS.some(function (part) {
                return manifestUrl.indexOf(part) !== -1;
            });
            if (legacyVttApp) profiles = ['vtt'];
        }
        return !profiles.length || profiles.indexOf(activeProfile.id) !== -1;
    };

    applyProfile(activeProfile, {
        cache: !!window.VELLUM_DEPLOYMENT_PROFILE
    });

    if (window.document && !document.body) {
        document.addEventListener('DOMContentLoaded', function () {
            applyProfile(activeProfile, { cache: false });
        }, { once: true });
    }

    if (window.VELLUM_DEPLOYMENT_PROFILE && window.VELLUM_DEPLOYMENT_PROFILE.schema) {
        window.VellumDeploymentProfileReady = Promise.resolve(activeProfile);
    } else if (typeof window.fetch === 'function' && window.location.protocol !== 'file:') {
        window.VellumDeploymentProfileReady = window.fetch('/api/vellumos/runtime-profile', {
            credentials: 'same-origin',
            cache: 'no-store'
        }).then(function (response) {
            if (!response.ok) throw new Error('Deployment profile request failed');
            return response.json();
        }).then(function (profile) {
            return applyProfile(profile);
        }).catch(function () {
            return activeProfile;
        });
    } else {
        window.VellumDeploymentProfileReady = Promise.resolve(activeProfile);
    }
})();
