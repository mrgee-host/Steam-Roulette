
const MILLENNIUM_IS_CLIENT_MODULE = true;
const pluginName = "steam-roulette";

function InitializePlugins() {
    window.PLUGIN_LIST = window.PLUGIN_LIST || {};
    window.PLUGIN_LIST[pluginName] = window.PLUGIN_LIST[pluginName] || {};
    window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS = window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS || {};
}
InitializePlugins();

let PluginEntryPointMain = function() {
    return function(exports, MILLENNIUM_API, SP_REACTDOM, SP_REACT) {
        "use strict";

        const h = SP_REACT.createElement;
        const { useState, useEffect, useRef, useCallback, useMemo } = SP_REACT;

        function safeRender(element, container) {
            try {
                if (SP_REACTDOM && typeof SP_REACTDOM.createRoot === "function") {
                    const root = SP_REACTDOM.createRoot(container);
                    root.render(element);
                    return root;
                } else if (SP_REACTDOM && typeof SP_REACTDOM.render === "function") {
                    SP_REACTDOM.render(element, container);
                }
            } catch (err) {
                console.error("[SteamRoulette] safeRender error:", err);
            }
        }

        function playCardFlourishAudio(type) {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                if (ctx.state === "suspended") ctx.resume();

                if (type === "gather") {
                    
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(140, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.16);
                    gain.gain.setValueAtTime(0.22, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(ctx.currentTime);
                    osc.stop(ctx.currentTime + 0.16);

                    const bufLen = Math.floor(ctx.sampleRate * 0.12);
                    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
                    const channel = buffer.getChannelData(0);
                    for (let j = 0; j < bufLen; j++) {
                        channel[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufLen * 0.35));
                    }
                    const noise = ctx.createBufferSource();
                    noise.buffer = buffer;
                    const filter = ctx.createBiquadFilter();
                    filter.type = "bandpass";
                    filter.frequency.setValueAtTime(800, ctx.currentTime);
                    filter.Q.value = 1.5;
                    const noiseGain = ctx.createGain();
                    noiseGain.gain.setValueAtTime(0.18, ctx.currentTime);
                    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
                    noise.connect(filter);
                    filter.connect(noiseGain);
                    noiseGain.connect(ctx.destination);
                    noise.start(ctx.currentTime);
                } else if (type === "riffle") {
                    
                    const count = 30;
                    const startTime = ctx.currentTime;
                    for (let i = 0; i < count; i++) {
                        const time = startTime + (i * 0.038);
                        const bufLen = Math.floor(ctx.sampleRate * 0.022);
                        const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
                        const channel = buffer.getChannelData(0);
                        for (let j = 0; j < bufLen; j++) {
                            channel[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufLen * 0.28));
                        }
                        const noise = ctx.createBufferSource();
                        noise.buffer = buffer;
                        const filter = ctx.createBiquadFilter();
                        filter.type = "bandpass";
                        filter.frequency.setValueAtTime(1100 + (i * 45) + (Math.random() * 180 - 90), time);
                        filter.Q.value = 2.0;
                        const gain = ctx.createGain();
                        
                        gain.gain.setValueAtTime(0.28, time);
                        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.024);
                        noise.connect(filter);
                        filter.connect(gain);
                        gain.connect(ctx.destination);
                        noise.start(time);
                    }
                } else if (type === "snap") {
                    
                    const bufLen = Math.floor(ctx.sampleRate * 0.045);
                    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
                    const channel = buffer.getChannelData(0);
                    for (let j = 0; j < bufLen; j++) {
                        channel[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufLen * 0.22));
                    }
                    const noise = ctx.createBufferSource();
                    noise.buffer = buffer;
                    const filter = ctx.createBiquadFilter();
                    filter.type = "bandpass";
                    filter.frequency.setValueAtTime(2200, ctx.currentTime);
                    filter.Q.value = 2.2;
                    const gain = ctx.createGain();
                    gain.gain.setValueAtTime(0.32, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(ctx.destination);
                    noise.start(ctx.currentTime);

                    const osc = ctx.createOscillator();
                    const oscGain = ctx.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(160, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.06);
                    oscGain.gain.setValueAtTime(0.25, ctx.currentTime);
                    oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
                    osc.connect(oscGain);
                    oscGain.connect(ctx.destination);
                    osc.start(ctx.currentTime);
                    osc.stop(ctx.currentTime + 0.06);
                } else if (type === "reveal") {
                    
                    const bass = ctx.createOscillator();
                    const bassGain = ctx.createGain();
                    bass.type = "triangle";
                    bass.frequency.setValueAtTime(95, ctx.currentTime);
                    bass.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.25);
                    bassGain.gain.setValueAtTime(0.18, ctx.currentTime);
                    bassGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
                    bass.connect(bassGain);
                    bassGain.connect(ctx.destination);
                    bass.start(ctx.currentTime);
                    bass.stop(ctx.currentTime + 0.25);

                    const notes = [783.99, 987.77, 1174.66, 1567.98];
                    notes.forEach((freq, idx) => {
                        const time = ctx.currentTime + (idx * 0.065);
                        const osc = ctx.createOscillator();
                        const gain = ctx.createGain();
                        osc.type = "sine";
                        osc.frequency.setValueAtTime(freq, time);
                        gain.gain.setValueAtTime(0.12, time);
                        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.45);
                        osc.connect(gain);
                        gain.connect(ctx.destination);
                        osc.start(time);
                        osc.stop(time + 0.45);
                    });
                }
            } catch (e) {}
        }

        const resolvedPosterUrl = {};

        function getPosterUrls(appid) {
            if (!appid) return [];
            const list = [
                `/assets/${appid}/library_600x900.jpg`,
                `https://steamloopback.host/assets/${appid}/library_600x900.jpg`,
                `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/library_600x900.jpg`,
                `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/library_600x900.jpg`,
                `https://steamcdn-a.akamaihd.net/steam/apps/${appid}/library_600x900.jpg`,
                `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/library_600x900_2x.jpg`,
                `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/library_600x900_2x.jpg`
            ];
            const cached = resolvedPosterUrl[appid];
            if (cached) {
                return [cached, ...list.filter(u => u !== cached)];
            }
            return list;
        }

        function preloadPoster(appid) {
            if (!appid || resolvedPosterUrl[appid]) return;
            const urls = getPosterUrls(appid);
            if (!urls.length) return;
            let idx = 0;
            const img = new Image();
            img.onload = () => {
                if (urls[idx]) resolvedPosterUrl[appid] = urls[idx];
            };
            img.onerror = () => {
                idx++;
                if (idx < urls.length) {
                    img.src = urls[idx];
                }
            };
            img.src = urls[0];
        }

        const CONFIG_KEY = "steam_random_picker_config";
        function loadConfig() {
            try {
                const s = localStorage.getItem(CONFIG_KEY);
                return s ? JSON.parse(s) : { installedOnly: false, unplayedOnly: false, selectedCollection: "all", soundEnabled: true, maxShuffles: 5, durationFilter: "all", themeEnabled: false };
            } catch (e) {
                return { installedOnly: false, unplayedOnly: false, selectedCollection: "all", soundEnabled: true, maxShuffles: 5, durationFilter: "all", themeEnabled: false };
            }
        }
        function saveConfig(cfg) {
            try {
                localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
            } catch (e) {}
        }

        function formatPlaytime(minutes) {
            if (!minutes || minutes <= 0) {
                return "";
            }
            
            const rawHours = minutes / 60;
            const hours = Math.max(0.1, rawHours).toFixed(1);
            return `${hours} hrs`;
        }

        function formatLastPlayed(timestamp) {
            if (!timestamp || timestamp <= 0) return "";
            const date = new Date(timestamp * 1000);
            const now = new Date();
            const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
            if (diffDays === 0) return "Today";
            if (diffDays === 1) return "Yesterday";
            if (diffDays < 30) return `${diffDays} days ago`;
            if (diffDays < 365) return `${Math.floor(diffDays / 30)} mos ago`;
            return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
        }

        function fetchSteamApps() {
            const appStore = window.appStore || Reflect.get(globalThis, "appStore");
            const colStore = window.collectionStore || Reflect.get(globalThis, "collectionStore");

            const hiddenAppIdSet = new Set();
            if (colStore) {
                try {
                    const hidCol = colStore.hiddenCollection || (typeof colStore.GetHiddenCollection === "function" && colStore.GetHiddenCollection());
                    if (hidCol) {
                        const hidList = hidCol.allApps || hidCol.apps || hidCol.m_rgApps || [];
                        for (const ha of hidList) {
                            const hid = typeof ha === "number" ? ha : (ha?.appid || ha?.nAppId || ha?.m_unAppId);
                            if (hid) hiddenAppIdSet.add(hid);
                        }
                    }
                } catch (e) {}
            }

            let rawApps = [];
            if (appStore && Array.isArray(appStore.allApps)) {
                rawApps = appStore.allApps;
            } else if (colStore && colStore.allGamesCollection && Array.isArray(colStore.allGamesCollection.allApps)) {
                rawApps = colStore.allGamesCollection.allApps;
            }

            const apps = [];
            for (const a of rawApps) {
                if (!a) continue;
                const appid = a.appid || a.nAppId || a.m_unAppId;
                if (!appid || typeof appid !== "number") continue;

                let isHidden = false;
                try {
                    if (typeof a.BIsHidden === "function" && a.BIsHidden()) {
                        isHidden = true;
                    } else if (a.visible_in_game_list === false || a.hidden === true || a.is_hidden === true || a.bIsHidden === true) {
                        isHidden = true;
                    } else if (colStore && typeof colStore.BIsHidden === "function" && colStore.BIsHidden(appid)) {
                        isHidden = true;
                    } else if (hiddenAppIdSet.has(appid)) {
                        isHidden = true;
                    } else if (a.per_client_data && a.per_client_data[0] && (a.per_client_data[0].hidden === true || a.per_client_data[0].is_hidden === true)) {
                        isHidden = true;
                    }
                } catch (e) {}
                if (isHidden) continue;

                const isShortcut = typeof a.BIsShortcut === "function" ? a.BIsShortcut() : false;
                const isGame = typeof a.BIsGame === "function" ? a.BIsGame() : (a.app_type === 1 || a.app_type === undefined || isShortcut);

                let isInstalled = false;
                if (typeof a.BIsInstalled === "function") {
                    try { isInstalled = a.BIsInstalled(); } catch (e) {}
                } else if (a.installed !== undefined) {
                    isInstalled = !!a.installed;
                } else if (a.per_client_data && a.per_client_data[0]) {
                    isInstalled = !!a.per_client_data[0].installed;
                }

                const displayName = a.display_name || a.name || a.strDisplayName || `Game ${appid}`;
                const playtime = a.minutes_playtime_forever
                    || a.playtime_forever
                    || (a.per_client_data && a.per_client_data[0]?.minutes_playtime_forever)
                    || (a.per_client_data && a.per_client_data[0]?.playtime_forever)
                    || a.nPlaytimeForever
                    || a.m_nPlaytimeForever
                    || 0;
                const lastPlayed = a.rt_last_time_played
                    || a.rtime_last_played
                    || (a.per_client_data && a.per_client_data[0]?.rt_last_time_played)
                    || (a.per_client_data && a.per_client_data[0]?.rtime_last_played)
                    || 0;

                const reviewPct = (typeof a.review_percentage === "number" && a.review_percentage > 0) ? a.review_percentage : null;
                const reviewScore = (typeof a.review_score === "number" && a.review_score > 0) ? a.review_score : null;
                const releaseTs = a.rt_original_release_date || a.rt_steam_release_date || 0;
                const releaseYear = releaseTs > 0 ? new Date(releaseTs * 1000).getFullYear() : null;

                apps.push({
                    appid,
                    name: displayName,
                    isInstalled,
                    isShortcut,
                    isGame,
                    playtime,
                    lastPlayed,
                    reviewPct,
                    reviewScore,
                    releaseYear,
                    raw: a
                });
            }
            return apps;
        }

        function fetchSteamCollections(apps) {
            const colStore = window.collectionStore || Reflect.get(globalThis, "collectionStore");
            const collections = [];

            const validAppIdSet = new Set(apps.map(a => a.appid));

            collections.push({
                id: "all",
                name: `All Games (${apps.length})`,
                appIds: null
            });

            if (colStore) {
                
                if (colStore.favoritesCollection) {
                    const fav = colStore.favoritesCollection;
                    const favApps = (fav.allApps || fav.apps || fav.m_rgApps || []).map(a => (typeof a === "number" ? a : (a?.appid || a?.nAppId || a?.m_unAppId))).filter(Boolean);
                    const matchedFav = favApps.filter(id => validAppIdSet.has(id));
                    if (matchedFav.length > 0) {
                        collections.push({
                            id: "favorites",
                            name: `Favorites (${matchedFav.length})`,
                            appIds: matchedFav
                        });
                    }
                }

                const userCols = colStore.userCollections;
                if (userCols) {
                    const list = Array.isArray(userCols)
                        ? userCols
                        : (typeof userCols.values === "function" ? Array.from(userCols.values()) : Object.values(userCols));

                    for (const col of list) {
                        if (!col) continue;
                        const id = col.id || col.strId || col.m_strId || col.collectionId;
                        const name = col.displayName || col.name || col.strName || (typeof col.GetDisplayName === "function" ? col.GetDisplayName() : null) || id;
                        if (!name) continue;

                        if (String(id).toLowerCase() === "hidden" || name.toLowerCase() === "hidden") continue;

                        let colApps = [];
                        if (Array.isArray(col.allApps)) colApps = col.allApps;
                        else if (Array.isArray(col.apps)) colApps = col.apps;
                        else if (Array.isArray(col.m_rgApps)) colApps = col.m_rgApps;
                        else if (Array.isArray(col.visibleApps)) colApps = col.visibleApps;
                        else if (typeof col.GetApps === "function") {
                            try { colApps = col.GetApps() || []; } catch (e) {}
                        }

                        const appIds = colApps.map(a => (typeof a === "number" ? a : (a?.appid || a?.nAppId || a?.m_unAppId))).filter(Boolean);
                        
                        const matchedAppIds = appIds.filter(id => validAppIdSet.has(id));

                        if (matchedAppIds.length > 0) {
                            collections.push({
                                id: String(id),
                                name: `${name} (${matchedAppIds.length})`,
                                appIds: matchedAppIds,
                                rawCollection: col
                            });
                        }
                    }
                }
            }

            return collections;
        }

        function navigateToGame(appid) {
            try {
                if (window.SteamUIStore && typeof window.SteamUIStore.Navigate === "function") {
                    window.SteamUIStore.Navigate(`/library/app/${appid}`);
                } else {
                    window.location.hash = `#/library/app/${appid}`;
                }
            } catch (e) {
                console.error("[SteamRoulette] Navigate error:", e);
            }
        }

        function launchGame(appid) {
            try {
                if (window.SteamClient && window.SteamClient.Apps && typeof window.SteamClient.Apps.RunGame === "function") {
                    window.SteamClient.Apps.RunGame(appid, "", -1, 100);
                } else {
                    const a = document.createElement("a");
                    a.href = `steam://run/${appid}`;
                    a.style.display = "none";
                    document.body.appendChild(a);
                    a.click();
                    setTimeout(() => a.remove(), 100);
                }
            } catch (e) {
                console.error("[SteamRoulette] Launch error:", e);
            }
        }

        function installGame(appid) {
            try {
                const numId = Number(appid);
                console.log("[SteamRoulette] Installing game via SteamClient.Installs.OpenInstallWizard:", numId);

                if (window.SteamClient && window.SteamClient.Installs && typeof window.SteamClient.Installs.OpenInstallWizard === "function") {
                    window.SteamClient.Installs.OpenInstallWizard([numId], "0");
                } else {
                    navigateToGame(numId);
                }
            } catch (e) {
                console.error("[SteamRoulette] Install error:", e);
                navigateToGame(appid);
            }
        }

        function ensureCustomStyles() {
            let style = document.getElementById("steam-roulette-fan-styles");
            if (!style) {
                style = document.createElement("style");
                style.id = "steam-roulette-fan-styles";
                document.head.appendChild(style);
            }
            style.textContent = `
                
                .srp-stage {
                    perspective: 1200px;
                    perspective-origin: 50% 50%;
                    transform-style: preserve-3d;
                }

                
                @keyframes srp-anim-riffle-left {
                    0%   { transform: translate3d(-75px, 0px, -10px) rotateZ(-7deg); }
                    50%  { transform: translate3d(-92px, -16px, 15px) rotateZ(-12deg); }
                    100% { transform: translate3d(-75px, 0px, -10px) rotateZ(-7deg); }
                }

                
                @keyframes srp-anim-riffle-right {
                    0%   { transform: translate3d(75px, 0px, -10px) rotateZ(7deg); }
                    50%  { transform: translate3d(92px, -16px, 15px) rotateZ(12deg); }
                    100% { transform: translate3d(75px, 0px, -10px) rotateZ(7deg); }
                }

                
                @keyframes srp-anim-fly-ltr {
                    0%   { transform: translate3d(-85px, -10px, 20px) rotateZ(-11deg) scale(0.96); z-index: 35; }
                    40%  { transform: translate3d(0px, -48px, 60px) rotateZ(0deg) scale(1.06); z-index: 45; }
                    85%  { transform: translate3d(85px, 5px, 10px) rotateZ(9deg) scale(0.96); z-index: 25; }
                    100% { transform: translate3d(-85px, -10px, 20px) rotateZ(-11deg) scale(0.96); z-index: 35; }
                }

                
                @keyframes srp-anim-fly-rtl {
                    0%   { transform: translate3d(85px, -10px, 20px) rotateZ(11deg) scale(0.96); z-index: 35; }
                    40%  { transform: translate3d(0px, -48px, 60px) rotateZ(0deg) scale(1.06); z-index: 45; }
                    85%  { transform: translate3d(-85px, 5px, 10px) rotateZ(-9deg) scale(0.96); z-index: 25; }
                    100% { transform: translate3d(85px, -10px, 20px) rotateZ(11deg) scale(0.96); z-index: 35; }
                }

                
                @keyframes srp-anim-bridge {
                    0%   { transform: translate3d(0, 0, 0) scale(1); }
                    45%  { transform: translate3d(0, -38px, 45px) scale(1.05) rotateX(20deg); }
                    100% { transform: translate3d(0, 0, 15px) scale(1) rotateX(0deg); }
                }

                
                @keyframes srp-winner-pop {
                    0% {
                        transform: translate3d(0, 18px, -20px) scale(0.94);
                        opacity: 1;
                    }
                    60% {
                        transform: translate3d(0, -10px, 35px) scale(1.05);
                        opacity: 1;
                    }
                    100% {
                        transform: translate3d(0, 0px, 25px) scale(1.02);
                        opacity: 1;
                    }
                }

                
                @keyframes srp-glow-aura {
                    0%, 100% {
                        box-shadow: 0 0 18px var(--srp-glow, rgba(6, 191, 255, 0.45)), 0 6px 18px rgba(0, 0, 0, 0.35);
                    }
                    50% {
                        box-shadow: 0 0 28px var(--srp-glow-strong, rgba(6, 191, 255, 0.75)), 0 8px 22px rgba(0, 0, 0, 0.4);
                    }
                }

                .srp-card-base {
                    transform-origin: 50% 85%;
                    backface-visibility: hidden;
                    will-change: transform, opacity;
                }

                .srp-btn-interactive {
                    transition: transform 0.16s ease, box-shadow 0.18s ease, filter 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
                }

                .srp-btn-interactive:not(:disabled):hover {
                    transform: translateY(-1px);
                    filter: brightness(1.1);
                }

                .srp-btn-interactive:not(:disabled):active {
                    transform: translateY(0px) scale(0.985);
                }

                .srp-btn-secondary:hover {
                    background-color: rgba(255, 255, 255, 0.12) !important;
                    border-color: rgba(255, 255, 255, 0.35) !important;
                    color: #ffffff !important;
                }

                .srp-btn-sound:hover {
                    background-color: rgba(255, 255, 255, 0.12) !important;
                    border-color: rgba(102, 192, 244, 0.55) !important;
                }

                .srp-dealer-pill .srp-fan-left,
                .srp-dealer-pill .srp-fan-right {
                    transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
                    transform-origin: 12px 19px;
                }

                .srp-dealer-pill:not(:disabled):hover .srp-fan-left {
                    transform: rotate(-10deg) translateX(-1px);
                }

                .srp-dealer-pill:not(:disabled):hover .srp-fan-right {
                    transform: rotate(10deg) translateX(1px);
                }

                .srp-dealer-pill:not(:disabled):active {
                    transform: translateY(2px) scale(0.985) !important;
                }
            `;
        }

        const dominantColorCache = {};

        function RecentThumbnailItem(props) {
            const { game, isSelected, onClick } = props;
            const [urlIdx, setUrlIdx] = useState(0);
            const [failedAll, setFailedAll] = useState(false);
            const [hovered, setHovered] = useState(false);
            const [accentRgb, setAccentRgb] = useState(() => (game?.appid && dominantColorCache[game.appid]) || [6, 191, 255]);
            const urls = useMemo(() => getPosterUrls(game ? game.appid : null), [game?.appid]);

            useEffect(() => {
                setUrlIdx(0);
                setFailedAll(false);
                setAccentRgb((game?.appid && dominantColorCache[game.appid]) || [6, 191, 255]);
            }, [game?.appid]);

            const updateRecentAccent = useCallback((el) => {
                if (game?.appid && dominantColorCache[game.appid]) {
                    setAccentRgb(dominantColorCache[game.appid]);
                    return;
                }
                const rgb = extractDominantRgb(el);
                if (rgb) {
                    if (game?.appid) dominantColorCache[game.appid] = rgb;
                    setAccentRgb(rgb);
                }
            }, [game?.appid]);

            const handleError = useCallback(() => {
                setUrlIdx(i => {
                    if (i + 1 < urls.length) {
                        return i + 1;
                    } else {
                        setFailedAll(true);
                        return i;
                    }
                });
            }, [urls]);

            return h("div", {
                onClick: onClick,
                onMouseEnter: () => setHovered(true),
                onMouseLeave: () => setHovered(false),
                style: {
                    position: "relative",
                    width: "36px",
                    height: "50px",
                    cursor: "pointer"
                }
            },
                hovered && game?.name && h("div", {
                    style: {
                        position: "absolute",
                        bottom: "calc(100% + 8px)",
                        right: "-2px",
                        backgroundColor: "#101822",
                        border: "1px solid rgba(6, 191, 255, 0.35)",
                        borderRadius: "8px",
                        padding: "6px 10px",
                        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.85), 0 0 10px rgba(6, 191, 255, 0.15)",
                        whiteSpace: "nowrap",
                        maxWidth: "240px",
                        zIndex: 200,
                        pointerEvents: "none",
                        display: "flex",
                        flexDirection: "column",
                        gap: "2px",
                        textAlign: "left"
                    }
                },
                    h("span", {
                        style: {
                            fontSize: "11px",
                            fontWeight: "700",
                            color: "#ffffff",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            maxWidth: "220px",
                            display: "block"
                        }
                    }, game.name),
                    h("span", {
                        style: {
                            fontSize: "9px",
                            fontWeight: "600",
                            color: isSelected ? `rgb(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]})` : "#8f98a0"
                        }
                    }, isSelected ? "Selected" : "Click to choose")
                ),
                h("div", {
                    style: {
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        borderRadius: "6px",
                        overflow: "hidden",
                        border: isSelected ? `2px solid rgb(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]})` : "1px solid rgba(255, 255, 255, 0.18)",
                        boxShadow: isSelected ? `0 0 10px rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.65)` : "0 2px 5px rgba(0, 0, 0, 0.4)",
                        transform: isSelected ? "scale(1.06)" : "scale(1)",
                        transition: "all 0.18s ease",
                        backgroundColor: "#10161f",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        boxSizing: "border-box"
                    }
                },
                (!failedAll && urls.length > 0)
                    ? h("img", {
                        src: urls[urlIdx],
                        onLoad: (e) => updateRecentAccent(e.currentTarget),
                        onError: handleError,
                        alt: "",
                        style: { width: "100%", height: "100%", objectFit: "cover", display: "block" }
                    })
                    : h("div", {
                        style: {
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "linear-gradient(135deg, #182230 0%, #0d141e 100%)",
                            padding: "2px",
                            boxSizing: "border-box"
                        }
                    },
                        h("span", { style: { fontSize: "14px" } }, "🎰"),
                        h("span", {
                            style: {
                                fontSize: "7px",
                                fontWeight: "700",
                                color: "#66c0f4",
                                lineHeight: "1.1",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                maxWidth: "32px"
                            }
                        }, game?.name ? game.name.substring(0, 4) : "")
                    )
                )
            );
        }

        function formatCompactPlayers(count) {
            if (count === undefined) return "...";
            if (count === null) return "N/A";
            const n = Number(count) || 0;
            if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
            if (n >= 100000) return `${Math.round(n / 1000)}K`;
            if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
            return String(n);
        }

        function extractDominantRgb(imgEl) {
            try {
                if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return null;
                const canvas = document.createElement("canvas");
                canvas.width = 24;
                canvas.height = 36;
                const ctx = canvas.getContext("2d");
                if (!ctx) return null;
                ctx.drawImage(imgEl, 0, 0, 24, 36);
                const data = ctx.getImageData(0, 0, 24, 36).data;

                const buckets = new Array(12).fill(0).map(() => ({ w: 0, r: 0, g: 0, b: 0 }));
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    const a = data[i + 3];
                    if (a < 128) continue;

                    const max = Math.max(r, g, b);
                    const min = Math.min(r, g, b);
                    const delta = max - min;
                    const val = max / 255;
                    const sat = max === 0 ? 0 : delta / max;

                    if (val < 0.16 || sat < 0.22 || (val > 0.96 && sat < 0.14)) continue;

                    let hue = 0;
                    if (delta > 0) {
                        if (max === r) hue = ((g - b) / delta) % 6;
                        else if (max === g) hue = (b - r) / delta + 2;
                        else hue = (r - g) / delta + 4;
                        hue = (hue * 60 + 360) % 360;
                    }
                    const idx = Math.floor(hue / 30) % 12;
                    const weight = sat * sat * val;
                    buckets[idx].w += weight;
                    buckets[idx].r += r * weight;
                    buckets[idx].g += g * weight;
                    buckets[idx].b += b * weight;
                }

                let best = null;
                for (const bk of buckets) {
                    if (bk.w > 0 && (!best || bk.w > best.w)) {
                        best = bk;
                    }
                }
                if (!best || best.w <= 0) return null;

                let r = best.r / best.w;
                let g = best.g / best.w;
                let b = best.b / best.w;
                const peak = Math.max(r, g, b);
                if (peak > 0 && peak < 195) {
                    const scale = 195 / peak;
                    r = Math.min(255, r * scale);
                    g = Math.min(255, g * scale);
                    b = Math.min(255, b * scale);
                }
                return [Math.round(r), Math.round(g), Math.round(b)];
            } catch (e) {
                return null;
            }
        }

        function getReviewLabel(score) {
            const labels = {
                9: "Overwhelmingly Positive",
                8: "Very Positive",
                7: "Positive",
                6: "Mostly Positive",
                5: "Mixed",
                4: "Mostly Negative",
                3: "Negative",
                2: "Very Negative",
                1: "Overwhelmingly Negative"
            };
            return labels[score] || "Steam Reviews";
        }

        function PosterCardItem(props) {
            const { game, isWinner, shufflePhase, index, totalCards, hltbInfo, playerCount, reviewInfo, onAccentReady } = props;
            const [urlIdx, setUrlIdx] = useState(0);
            const [failedAll, setFailedAll] = useState(false);
            const [loaded, setLoaded] = useState(false);
            const [popped, setPopped] = useState(false);
            const [tilt, setTilt] = useState({ active: false, rx: 0, ry: 0 });
            const [pcHovered, setPcHovered] = useState(false);
            const [revHovered, setRevHovered] = useState(false);
            const [accentRgb, setAccentRgb] = useState([6, 191, 255]);
            const imgRef = useRef(null);

            const urls = useMemo(() => getPosterUrls(game ? game.appid : null), [game?.appid]);

            useEffect(() => {
                setUrlIdx(0);
                setFailedAll(false);
                setAccentRgb((game?.appid && dominantColorCache[game.appid]) || [6, 191, 255]);
                if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
                    setLoaded(true);
                } else {
                    setLoaded(false);
                }
            }, [game?.appid]);

            const updateAccentFromImg = useCallback((el) => {
                if (game?.appid && dominantColorCache[game.appid]) {
                    const cached = dominantColorCache[game.appid];
                    setAccentRgb(cached);
                    if (onAccentReady) onAccentReady(game.appid, cached);
                    return;
                }
                const rgb = extractDominantRgb(el);
                if (rgb) {
                    if (game?.appid) dominantColorCache[game.appid] = rgb;
                    setAccentRgb(rgb);
                    if (onAccentReady && game?.appid) onAccentReady(game.appid, rgb);
                }
            }, [game?.appid, onAccentReady]);

            useEffect(() => {
                if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
                    setLoaded(true);
                    if (isWinner && shufflePhase === "reveal") {
                        updateAccentFromImg(imgRef.current);
                    }
                }
            }, [isWinner, shufflePhase, game?.appid, urlIdx, updateAccentFromImg]);

            useEffect(() => {
                if (isWinner && shufflePhase === "reveal") {
                    setPopped(false);
                    const t = setTimeout(() => setPopped(true), 520);
                    return () => clearTimeout(t);
                } else {
                    setPopped(false);
                    setTilt({ active: false, rx: 0, ry: 0 });
                }
            }, [isWinner, shufflePhase, game?.appid]);

            const handleTiltMove = useCallback((e) => {
                if (!isWinner || shufflePhase !== "reveal" || !popped) return;
                const r = e.currentTarget.getBoundingClientRect();
                if (!r.width || !r.height) return;
                const nx = (e.clientX - r.left) / r.width;
                const ny = (e.clientY - r.top) / r.height;
                const ry = (nx - 0.5) * 16;
                const rx = (0.5 - ny) * 16;
                setTilt({
                    active: true,
                    rx: Number(rx.toFixed(2)),
                    ry: Number(ry.toFixed(2))
                });
            }, [isWinner, shufflePhase, popped]);

            const handleTiltLeave = useCallback(() => {
                setTilt({ active: false, rx: 0, ry: 0 });
            }, []);

            const handleError = useCallback(() => {
                setUrlIdx(i => {
                    if (i + 1 < urls.length) {
                        return i + 1;
                    } else {
                        setFailedAll(true);
                        return i;
                    }
                });
            }, [urls]);

            const offset = index - 2;
            const idleRot = offset * 8.5;       
            const idleX = offset * 68;          
            const idleY = Math.abs(offset) * 8; 
            const idleZ = 20 - Math.abs(offset) * 6; 
            const idleScale = 1 - Math.abs(offset) * 0.035;

            let cardTransform = "";
            let cardTransition = "none";
            let animStyle = {};
            let zIndexVal = 10 + idleZ;
            let cardOpacity = 1;

            if (shufflePhase === "idle") {
                cardTransform = `translate3d(${idleX}px, ${idleY}px, ${idleZ}px) rotateZ(${idleRot}deg) scale(${idleScale})`;
                cardTransition = "transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease";
                cardOpacity = 1;
            } else if (shufflePhase === "gather") {
                
                cardTransform = `translate3d(0px, ${offset * 2}px, ${index * 3}px) rotateZ(0deg) scale(0.96)`;
                cardTransition = "transform 0.24s cubic-bezier(0.25, 1, 0.5, 1)";
                zIndexVal = 20 + index;
            } else if (shufflePhase === "riffle") {
                
                if (index === 0) {
                    animStyle = { animation: "srp-anim-riffle-left 0.32s ease-in-out infinite", zIndex: 18 };
                } else if (index === 1) {
                    animStyle = { animation: "srp-anim-fly-ltr 0.38s ease-in-out infinite", zIndex: 35 };
                } else if (index === 2) {
                    animStyle = { animation: "srp-anim-fly-rtl 0.35s ease-in-out infinite", zIndex: 40 };
                } else if (index === 3) {
                    animStyle = { animation: "srp-anim-riffle-right 0.32s ease-in-out infinite", zIndex: 18 };
                } else if (index === 4) {
                    animStyle = { animation: "srp-anim-fly-ltr 0.42s ease-in-out infinite reverse", zIndex: 30 };
                }
            } else if (shufflePhase === "bridge") {
                
                animStyle = { animation: "srp-anim-bridge 0.28s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards", zIndex: 25 };
            } else if (shufflePhase === "reveal") {
                
                if (isWinner) {
                    if (popped) {
                        animStyle = {
                            animation: "srp-glow-aura 2.2s ease-in-out infinite",
                            zIndex: 60
                        };
                        cardTransform = `perspective(750px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.05 : 1.03})`;
                        cardTransition = tilt.active ? "transform 0.06s ease-out" : "transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)";
                    } else {
                        animStyle = {
                            animation: "srp-winner-pop 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards, srp-glow-aura 2.2s ease-in-out infinite 0.5s",
                            zIndex: 60
                        };
                    }
                    cardOpacity = 1;
                } else {
                    
                    cardTransform = `translate3d(${idleX}px, ${idleY}px, ${idleZ}px) rotateZ(${idleRot}deg) scale(${idleScale})`;
                    cardTransition = "transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.35s ease";
                    cardOpacity = 1;
                    zIndexVal = 10 + idleZ;
                }
            }

            return h("div", {
                className: "srp-card-base",
                onMouseMove: handleTiltMove,
                onMouseLeave: handleTiltLeave,
                style: {
                    position: "absolute",
                    top: "0px",
                    width: "185px",
                    height: "278px",
                    borderRadius: "14px",
                    overflow: "visible",
                    backgroundColor: "#141c26",
                    isolation: "isolate",
                    pointerEvents: (isWinner && shufflePhase === "reveal") ? "auto" : "none",
                    border: isWinner && shufflePhase === "reveal"
                        ? `2px solid rgb(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]})`
                        : "1px solid rgba(255,255,255,0.14)",
                    
                    boxShadow: isWinner && shufflePhase === "reveal"
                        ? `0 0 22px rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.55), 0 6px 18px rgba(0, 0, 0, 0.35)`
                        : "0 4px 14px rgba(0, 0, 0, 0.28)",
                    "--srp-glow": `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.45)`,
                    "--srp-glow-strong": `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.78)`,
                    boxSizing: "border-box",
                    transform: cardTransform || undefined,
                    transition: cardTransition,
                    zIndex: zIndexVal,
                    opacity: cardOpacity,
                    ...animStyle
                }
            },
                
                (!failedAll && urls.length > 0)
                    ? h("div", {
                        style: {
                            position: "relative",
                            width: "100%",
                            height: "100%",
                            borderRadius: "12px",
                            overflow: "hidden",
                            background: "linear-gradient(145deg, #1a2535 0%, #0c131d 100%)"
                        }
                    },
                        !loaded && h("div", {
                            style: {
                                position: "absolute",
                                inset: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                pointerEvents: "none"
                            }
                        },
                            h("span", { style: { fontSize: "30px", opacity: 0.22 } }, "🎰")
                        ),
                        h("img", {
                            ref: imgRef,
                            src: urls[urlIdx],
                            onLoad: (e) => {
                                if (game?.appid && urls[urlIdx]) resolvedPosterUrl[game.appid] = urls[urlIdx];
                                setLoaded(true);
                                if (isWinner) updateAccentFromImg(e.currentTarget);
                            },
                            onError: () => {
                                setLoaded(false);
                                handleError();
                            },
                            alt: "",
                            style: {
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: "block",
                                borderRadius: "12px",
                                opacity: (loaded || (game?.appid && resolvedPosterUrl[game.appid] === urls[urlIdx])) ? 1 : 0,
                                transition: "opacity 0.2s ease"
                            }
                        })
                    )
                    : h("div", {
                        style: {
                            width: "100%",
                            height: "100%",
                            borderRadius: "12px",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "linear-gradient(145deg, #1a2535 0%, #0c131d 100%)",
                            border: "1px dashed rgba(102, 192, 244, 0.25)",
                            boxSizing: "border-box",
                            padding: "16px",
                            textAlign: "center"
                        }
                    },
                        h("span", { style: { fontSize: "38px", marginBottom: "12px", opacity: 0.85 } }, "🎰"),
                        h("div", {
                            style: {
                                fontSize: "13px",
                                fontWeight: "800",
                                color: "#66c0f4",
                                lineHeight: "1.3",
                                wordBreak: "break-word"
                            }
                        }, game?.name || "Game")
                    ),

                

                h("div", {
                    style: {
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        borderRadius: "12px",
                        background: isWinner && shufflePhase === "reveal"
                            ? "linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.2) 40%, rgba(13,20,27,0.95) 82%, rgba(13,20,27,1) 100%)"
                            : "linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.35) 100%)",
                        pointerEvents: "none"
                    }
                }),

                isWinner && shufflePhase === "reveal" && h("div", {
                    style: {
                        position: "absolute",
                        top: "8px",
                        left: "8px",
                        right: "8px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        zIndex: 4,
                        pointerEvents: "none"
                    }
                },
                    (() => {
                        const pctVal = (reviewInfo && reviewInfo.pct > 0) ? Number(reviewInfo.pct) : (game?.reviewPct > 0 ? Number(game.reviewPct) : null);
                        if (!pctVal) return h("span", null);
                        const revColor = pctVal >= 70 ? "#66c0f4" : (pctVal >= 40 ? "#ffc83b" : "#f87171");
                        const revBorder = pctVal >= 70 ? "rgba(102, 192, 244, 0.55)" : (pctVal >= 40 ? "rgba(255, 200, 59, 0.55)" : "rgba(248, 113, 113, 0.55)");
                        const tipText = (reviewInfo && reviewInfo.desc)
                            ? `${reviewInfo.desc} (${Number(reviewInfo.total || 0).toLocaleString("en-US")} reviews)`
                            : `${getReviewLabel(game?.reviewScore)} (${pctVal}% positive)`;
                        return h("div", {
                            onMouseEnter: () => setRevHovered(true),
                            onMouseLeave: () => setRevHovered(false),
                            style: {
                                position: "relative",
                                pointerEvents: "auto"
                            }
                        },
                            h("span", {
                                style: {
                                    padding: "3px 7px",
                                    borderRadius: "8px",
                                    fontSize: "9px",
                                    fontWeight: "800",
                                    backgroundColor: "rgba(0,0,0,0.85)",
                                    border: `1px solid ${revBorder}`,
                                    color: revColor,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "3px"
                                }
                            },
                                h("svg", {
                                    width: "9",
                                    height: "9",
                                    viewBox: "0 0 24 24",
                                    fill: "currentColor",
                                    style: { flexShrink: 0 }
                                },
                                    h("path", { d: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" })
                                ),
                                `${pctVal}%`
                            ),
                            revHovered && h("div", {
                                style: {
                                    position: "absolute",
                                    top: "calc(100% + 5px)",
                                    left: 0,
                                    backgroundColor: "#101822",
                                    border: "1px solid rgba(102, 192, 244, 0.4)",
                                    borderRadius: "6px",
                                    padding: "4px 8px",
                                    fontSize: "10px",
                                    fontWeight: "600",
                                    color: "#ffffff",
                                    whiteSpace: "nowrap",
                                    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.85)",
                                    zIndex: 200,
                                    pointerEvents: "none"
                                }
                            }, tipText)
                        );
                    })(),
                    h("div", {
                        onMouseEnter: () => setPcHovered(true),
                        onMouseLeave: () => setPcHovered(false),
                        style: {
                            position: "relative",
                            pointerEvents: "auto"
                        }
                    },
                        h("span", {
                            style: {
                                padding: "3px 7px",
                                borderRadius: "8px",
                                fontSize: "9px",
                                fontWeight: "800",
                                backgroundColor: "rgba(0,0,0,0.85)",
                                border: playerCount > 0 ? "1px solid rgba(163, 230, 53, 0.5)" : "1px solid rgba(255, 255, 255, 0.18)",
                                color: playerCount > 0 ? "#a3e635" : "#8f98a0",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px"
                            }
                        },
                            playerCount > 0 && h("span", {
                                style: {
                                    width: "5px",
                                    height: "5px",
                                    borderRadius: "50%",
                                    backgroundColor: "#a3e635"
                                }
                            }),
                            formatCompactPlayers(playerCount)
                        ),
                        pcHovered && playerCount !== undefined && h("div", {
                            style: {
                                position: "absolute",
                                top: "calc(100% + 5px)",
                                right: 0,
                                backgroundColor: "#101822",
                                border: "1px solid rgba(163, 230, 53, 0.4)",
                                borderRadius: "6px",
                                padding: "4px 8px",
                                fontSize: "10px",
                                fontWeight: "600",
                                color: "#ffffff",
                                whiteSpace: "nowrap",
                                boxShadow: "0 6px 18px rgba(0, 0, 0, 0.85)",
                                zIndex: 200,
                                pointerEvents: "none"
                            }
                        }, playerCount === null ? "Player count unavailable" : `${Number(playerCount).toLocaleString("en-US")} players online`)
                    )
                ),

                isWinner && shufflePhase === "reveal" && h("div", {
                    style: {
                        position: "absolute",
                        bottom: "8px",
                        left: "10px",
                        right: "10px",
                        zIndex: 4,
                        pointerEvents: "none"
                    }
                },
                    h("div", {
                        style: {
                            fontSize: "13px",
                            fontWeight: "800",
                            color: "#ffffff",
                            textShadow: "0 2px 5px rgba(0,0,0,0.95)",
                            lineHeight: "1.2",
                            maxHeight: "32px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            marginBottom: "3px"
                        }
                    }, game?.name),
                    (hltbInfo && (hltbInfo.main > 0 || hltbInfo.comp100 > 0)) && h("div", {
                        style: {
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            fontSize: "10px",
                            marginBottom: "3px",
                            color: "#c7d5e0"
                        }
                    },
                        hltbInfo.main > 0 && h("span", null, "Main: ", h("strong", { style: { color: "#06BFFF" } }, `${hltbInfo.main}h`)),
                        hltbInfo.comp100 > 0 && h("span", null, "100%: ", h("strong", { style: { color: "#a3e635" } }, `${hltbInfo.comp100}h`))
                    ),
                    (() => {
                        const pt = formatPlaytime(game?.playtime);
                        const lp = formatLastPlayed(game?.lastPlayed);
                        if (!pt && !lp) return null;
                        return h("div", {
                            style: {
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "10px",
                                color: "#8f98a0"
                            }
                        },
                            pt ? h("span", null, h("strong", { style: { color: "#66c0f4" } }, pt)) : h("span", null),
                            lp ? h("span", null, h("strong", { style: { color: "#66c0f4" } }, lp)) : null
                        );
                    })()
                )
            );
        }

        function CustomDeckDropdown(props) {
            const { value, options, onChange, disabled } = props;
            const [isOpen, setIsOpen] = useState(false);
            const ref = useRef(null);

            const selected = options.find(o => o.value === value) || options[0];

            useEffect(() => {
                if (disabled) setIsOpen(false);
            }, [disabled]);

            useEffect(() => {
                const handleClickOutside = (e) => {
                    if (ref.current && !ref.current.contains(e.target)) {
                        setIsOpen(false);
                    }
                };
                window.addEventListener("mousedown", handleClickOutside);
                return () => window.removeEventListener("mousedown", handleClickOutside);
            }, []);

            return h("div", {
                ref: ref,
                style: {
                    position: "relative",
                    width: "100%",
                    userSelect: "none",
                    zIndex: isOpen ? 1000 : 2,
                    opacity: disabled ? 0.48 : 1,
                    transition: "opacity 0.18s ease"
                }
            },
                h("div", {
                    onClick: () => { if (!disabled) setIsOpen(!isOpen); },
                    style: {
                        width: "100%",
                        padding: "8px 12px",
                        backgroundColor: "#101721",
                        color: "#ffffff",
                        border: isOpen ? "1px solid #1a78c2" : "1px solid #233143",
                        borderRadius: "6px",
                        fontSize: "13px",
                        fontWeight: "600",
                        cursor: disabled ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        boxSizing: "border-box",
                        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.35)",
                        transition: "all 0.18s ease"
                    }
                },
                    h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } },
                        selected ? selected.label : "Select Deck"
                    ),
                    h("svg", {
                        width: "12",
                        height: "12",
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "#ffffff",
                        strokeWidth: "2.5",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        style: {
                            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.18s ease",
                            marginLeft: "8px",
                            flexShrink: 0
                        }
                    },
                        h("path", { d: "M6 9l6 6 6-6" })
                    )
                ),
                isOpen && h("div", {
                    style: {
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        right: 0,
                        backgroundColor: "#101822",
                        border: "1px solid #233143",
                        borderRadius: "6px",
                        overflowY: "auto",
                        maxHeight: "220px",
                        zIndex: 1001,
                        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.85)",
                        padding: "4px",
                        boxSizing: "border-box"
                    }
                },
                    options.map(opt => {
                        const isCur = opt.value === value;
                        return h("div", {
                            key: opt.value,
                            onClick: () => {
                                onChange(opt.value);
                                setIsOpen(false);
                            },
                            style: {
                                padding: "8px 12px",
                                borderRadius: "4px",
                                fontSize: "12px",
                                fontWeight: isCur ? "700" : "600",
                                color: "#ffffff",
                                backgroundColor: isCur ? "#1a78c2" : "transparent",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                whiteSpace: "nowrap",
                                transition: "background-color 0.12s ease",
                                marginBottom: "2px"
                            },
                            onMouseEnter: e => {
                                if (!isCur) e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
                            },
                            onMouseLeave: e => {
                                if (!isCur) e.currentTarget.style.backgroundColor = "transparent";
                            }
                        },
                            h("span", null, opt.label)
                        );
                    })
                )
            );
        }

        function CustomMiniDropdown(props) {
            const { value, options, onChange, alignRight, disabled } = props;
            const [isOpen, setIsOpen] = useState(false);
            const ref = useRef(null);

            const selected = options.find(o => o.value === value) || options[0];

            useEffect(() => {
                if (disabled) setIsOpen(false);
            }, [disabled]);

            useEffect(() => {
                const handleClickOutside = (e) => {
                    if (ref.current && !ref.current.contains(e.target)) {
                        setIsOpen(false);
                    }
                };
                window.addEventListener("mousedown", handleClickOutside);
                return () => window.removeEventListener("mousedown", handleClickOutside);
            }, []);

            return h("div", {
                ref: ref,
                style: {
                    position: "relative",
                    display: "inline-block",
                    userSelect: "none",
                    zIndex: isOpen ? 1000 : 2,
                    opacity: disabled ? 0.48 : 1,
                    transition: "opacity 0.18s ease"
                }
            },
                h("div", {
                    onClick: () => { if (!disabled) setIsOpen(!isOpen); },
                    style: {
                        padding: "4px 9px",
                        backgroundColor: "#101721",
                        color: "#ffffff",
                        border: isOpen ? "1px solid #1a78c2" : "1px solid #233143",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: "600",
                        cursor: disabled ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.35)",
                        transition: "all 0.15s ease"
                    }
                },
                    h("span", null, selected ? selected.label : ""),
                    h("svg", {
                        width: "10",
                        height: "10",
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "#ffffff",
                        strokeWidth: "2.5",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        style: {
                            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.15s ease"
                        }
                    },
                        h("path", { d: "M6 9l6 6 6-6" })
                    )
                ),
                isOpen && h("div", {
                    style: {
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: alignRight ? "auto" : 0,
                        right: alignRight ? 0 : "auto",
                        backgroundColor: "#101822",
                        border: "1px solid #233143",
                        borderRadius: "6px",
                        overflowY: "auto",
                        minWidth: "124px",
                        zIndex: 1001,
                        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.85)",
                        padding: "4px",
                        boxSizing: "border-box"
                    }
                },
                    options.map(opt => {
                        const isCur = opt.value === value;
                        return h("div", {
                            key: opt.value,
                            onClick: () => {
                                onChange(opt.value);
                                setIsOpen(false);
                            },
                            style: {
                                padding: "6px 10px",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: isCur ? "700" : "600",
                                color: "#ffffff",
                                backgroundColor: isCur ? "#1a78c2" : "transparent",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                whiteSpace: "nowrap",
                                transition: "background-color 0.12s ease",
                                marginBottom: "2px"
                            },
                            onMouseEnter: e => {
                                if (!isCur) e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
                            },
                            onMouseLeave: e => {
                                if (!isCur) e.currentTarget.style.backgroundColor = "transparent";
                            }
                        },
                            h("span", null, opt.label)
                        );
                    })
                )
            );
        }

        function CustomCheckbox(props) {
            const { checked, onChange, label, disabled } = props;
            const [hovered, setHovered] = useState(false);

            return h("label", {
                onClick: (e) => {
                    e.preventDefault();
                    if (!disabled) onChange(!checked);
                },
                onMouseEnter: () => { if (!disabled) setHovered(true); },
                onMouseLeave: () => setHovered(false),
                style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    fontSize: "11px",
                    fontWeight: "600",
                    color: checked ? "#ffffff" : (hovered && !disabled ? "#c7d5e0" : "#8f98a0"),
                    cursor: disabled ? "not-allowed" : "pointer",
                    opacity: disabled ? 0.48 : 1,
                    userSelect: "none",
                    transition: "color 0.15s ease, opacity 0.18s ease"
                }
            },
                h("div", {
                    style: {
                        width: "14px",
                        height: "14px",
                        borderRadius: "4px",
                        backgroundColor: checked ? "rgba(0, 210, 255, 0.18)" : "rgba(10, 16, 24, 0.65)",
                        border: checked
                            ? "1.5px solid #00d2ff"
                            : (hovered ? "1.5px solid rgba(0, 210, 255, 0.5)" : "1.5px solid rgba(255, 255, 255, 0.22)"),
                        boxShadow: checked ? "0 0 8px rgba(0, 210, 255, 0.4)" : "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxSizing: "border-box",
                        transition: "all 0.18s ease"
                    }
                },
                    checked && h("svg", {
                        width: "9",
                        height: "9",
                        viewBox: "0 0 12 12",
                        fill: "none",
                        stroke: "#00d2ff",
                        strokeWidth: "2.2",
                        strokeLinecap: "round",
                        strokeLinejoin: "round"
                    },
                        h("path", { d: "M2 6l3 3 5-5" })
                    )
                ),
                h("span", null, label)
            );
        }

        let backendQueue = Promise.resolve();
        async function callBackendDirect(methodName, args) {
            const caller = (MILLENNIUM_API && MILLENNIUM_API.Millennium && typeof MILLENNIUM_API.Millennium.callServerMethod === "function")
                ? MILLENNIUM_API.Millennium.callServerMethod
                : (window.Millennium && typeof window.Millennium.callServerMethod === "function" ? window.Millennium.callServerMethod : null);
            if (!caller) return null;
            const res = await caller(pluginName, methodName, args || {});
            return typeof res === "string" ? JSON.parse(res) : res;
        }
        function callBackend(methodName, args) {
            const run = () => callBackendDirect(methodName, args);
            const p = backendQueue.then(run, run);
            backendQueue = p.catch(() => null);
            return p;
        }

        function RandomPickerUI(props) {
            const [cfg, setCfg] = useState(loadConfig);
            const [apps, setApps] = useState([]);
            const [collections, setCollections] = useState([]);
            const [selectedCollection, setSelectedCollection] = useState(cfg.selectedCollection || "");
            const [installedOnly, setInstalledOnly] = useState(cfg.installedOnly || false);
            const [unplayedOnly, setUnplayedOnly] = useState(cfg.unplayedOnly || false);
            const [onlyGames, setOnlyGames] = useState(true);
            const [soundEnabled, setSoundEnabled] = useState(cfg.soundEnabled !== false);
            const [themeEnabled, setThemeEnabled] = useState(!!cfg.themeEnabled);
            const [themeHovered, setThemeHovered] = useState(false);
            const [themeStatus, setThemeStatus] = useState("idle");
            const [themeTitle, setThemeTitle] = useState("");
            const [themeReason, setThemeReason] = useState("");
            const themeAudioRef = useRef(null);
            const themeFadeRef = useRef(null);
            const [maxShuffles, setMaxShuffles] = useState(cfg.maxShuffles !== undefined ? cfg.maxShuffles : 5);
            const [durationFilter, setDurationFilter] = useState(cfg.durationFilter || "all");
            const [hltbMap, setHltbMap] = useState({});
            const [hasHltbCache, setHasHltbCache] = useState(false);
            const [shufflesCount, setShufflesCount] = useState(0);
            const [shuffleHistory, setShuffleHistory] = useState([]);
            const [filterHovered, setFilterHovered] = useState(false);
            const [soundHovered, setSoundHovered] = useState(false);
            const [playerCounts, setPlayerCounts] = useState({});
            const [reviewMap, setReviewMap] = useState({});

            useEffect(() => {
                if (collections.length > 0) {
                    if (!selectedCollection || !collections.some(c => c.id === selectedCollection)) {
                        setSelectedCollection(collections[0].id);
                    }
                }
            }, [collections, selectedCollection]);

            const [shufflePhase, setShufflePhase] = useState("idle");
            const [winnerGame, setWinnerGame] = useState(null);
            const [winnerAccent, setWinnerAccent] = useState(null);

            const handleAccentReady = useCallback((appid, rgb) => {
                setWinnerAccent(prev => {
                    if (prev && prev.appid === appid && prev.rgb[0] === rgb[0] && prev.rgb[1] === rgb[1] && prev.rgb[2] === rgb[2]) {
                        return prev;
                    }
                    return { appid, rgb };
                });
            }, []);
            
            const [fanDeckGames, setFanDeckGames] = useState([]);

            useEffect(() => {
                ensureCustomStyles();
            }, []);

            const stopThemeAudio = useCallback(() => {
                if (themeFadeRef.current) {
                    clearInterval(themeFadeRef.current);
                    themeFadeRef.current = null;
                }
                if (themeAudioRef.current) {
                    try {
                        themeAudioRef.current.pause();
                        themeAudioRef.current.src = "";
                    } catch (e) {}
                    themeAudioRef.current = null;
                }
            }, []);

            useEffect(() => {
                return () => stopThemeAudio();
            }, [stopThemeAudio]);

            useEffect(() => {
                const appid = winnerGame?.appid;
                if (!appid || shufflePhase !== "reveal") return;
                if (playerCounts[appid] !== undefined && reviewMap[appid] !== undefined) return;
                let cancelled = false;
                async function fetchMeta() {
                    try {
                        const parsed = await callBackendDirect("GetGameMeta", { app_id: appid });
                        if (!cancelled) {
                            const cnt = parsed && parsed.count !== undefined && parsed.count !== null ? Number(parsed.count) : null;
                            const rev = parsed && parsed.review && parsed.review.pct !== null && parsed.review.pct !== undefined ? parsed.review : null;
                            setPlayerCounts(prev => ({ ...prev, [appid]: cnt }));
                            setReviewMap(prev => ({ ...prev, [appid]: rev }));
                        }
                    } catch (e) {
                        if (!cancelled) {
                            setPlayerCounts(prev => ({ ...prev, [appid]: null }));
                            setReviewMap(prev => ({ ...prev, [appid]: null }));
                        }
                    }
                }
                fetchMeta();
                return () => { cancelled = true; };
            }, [winnerGame?.appid, shufflePhase, playerCounts, reviewMap]);

            useEffect(() => {
                stopThemeAudio();
                const appid = winnerGame?.appid;
                const name = winnerGame?.name;
                if (!themeEnabled || shufflePhase !== "reveal" || !appid || !name) {
                    setThemeStatus("idle");
                    setThemeTitle("");
                    return;
                }
                let cancelled = false;
                setThemeStatus("loading");
                setThemeTitle("");
                setThemeReason("");

                async function startTheme() {
                    try {
                        const parsed = await callBackendDirect("GetThemeSong", { app_id: appid, name: name });
                        if (cancelled) return;
                        if (!parsed || !parsed.url) {
                            setThemeReason(parsed?.reason || "be_null");
                            setThemeStatus("none");
                            return;
                        }
                        const audio = new Audio(parsed.url);
                        audio.loop = true;
                        audio.volume = 0;
                        audio.onerror = () => {
                            if (!cancelled) {
                                const code = audio.error ? audio.error.code : "unk";
                                setThemeReason(`audio_err:${code}${parsed.reason ? "|" + parsed.reason : ""}`);
                                stopThemeAudio();
                                setThemeStatus("none");
                            }
                        };
                        themeAudioRef.current = audio;
                        await audio.play();
                        if (cancelled) {
                            stopThemeAudio();
                            return;
                        }
                        setThemeStatus("playing");
                        setThemeTitle(parsed.title || name);
                        console.info("[SteamRoulette] Theme playing:", parsed.title || name, "source:", parsed.source || "Unknown");
                        let vol = 0;
                        themeFadeRef.current = setInterval(() => {
                            vol = Math.min(0.35, vol + 0.04);
                            if (themeAudioRef.current) {
                                themeAudioRef.current.volume = vol;
                            }
                            if (vol >= 0.35 && themeFadeRef.current) {
                                clearInterval(themeFadeRef.current);
                                themeFadeRef.current = null;
                            }
                        }, 60);
                    } catch (e) {
                        if (!cancelled) {
                            setThemeReason(`play_err:${e?.name || e?.message || "unk"}`);
                            stopThemeAudio();
                            setThemeStatus("none");
                        }
                    }
                }
                startTheme();
                return () => {
                    cancelled = true;
                    stopThemeAudio();
                };
            }, [themeEnabled, shufflePhase, winnerGame?.appid, winnerGame?.name, stopThemeAudio]);

            const refreshData = useCallback(() => {
                try {
                    const loadedApps = fetchSteamApps();
                    setApps(prev => (prev.length === loadedApps.length && prev.length > 0 ? prev : loadedApps));
                    const loadedCols = fetchSteamCollections(loadedApps);
                    setCollections(prev => (prev.length === loadedCols.length && prev.length > 0 ? prev : loadedCols));
                } catch (e) {
                    console.error("[SteamRoulette] refreshData error:", e);
                }
            }, []);

            useEffect(() => {
                refreshData();
            }, [refreshData]);

            useEffect(() => {
                let cancelled = false;
                async function loadHltbCache() {
                    try {
                        const parsed = await callBackend("GetHltbMap", {});
                        if (!cancelled && parsed && parsed.map && typeof parsed.map === "object" && !Array.isArray(parsed.map)) {
                            const count = Object.keys(parsed.map).length;
                            setHltbMap(parsed.map);
                            setHasHltbCache(!!parsed.hasPluginCache && count > 0);
                        }
                    } catch (e) {
                        console.error("[SteamRoulette] loadHltbCache error:", e);
                    }
                }
                loadHltbCache();
                return () => { cancelled = true; };
            }, []);

            useEffect(() => {
                const newCfg = { ...cfg, selectedCollection, installedOnly, unplayedOnly, soundEnabled, maxShuffles, durationFilter, themeEnabled };
                setCfg(newCfg);
                saveConfig(newCfg);
            }, [selectedCollection, installedOnly, unplayedOnly, soundEnabled, maxShuffles, durationFilter, themeEnabled]);

            const candidates = useMemo(() => {
                if (!apps.length || !collections.length) return [];
                let filtered = [...apps];

                if (onlyGames) {
                    filtered = filtered.filter(a => a.isGame);
                }

                const col = collections.find(c => c.id === selectedCollection) || collections[0];
                if (col && Array.isArray(col.appIds)) {
                    filtered = filtered.filter(a => col.appIds.includes(a.appid));
                }

                if (installedOnly) {
                    filtered = filtered.filter(a => a.isInstalled);
                }
                if (unplayedOnly) {
                    filtered = filtered.filter(a => a.playtime === 0);
                }
                if (hasHltbCache && durationFilter !== "all") {
                    filtered = filtered.filter(a => {
                        const info = hltbMap[String(a.appid)];
                        const mainHrs = info ? Number(info.main || 0) : 0;
                        if (!mainHrs || mainHrs <= 0) return false;
                        if (durationFilter === "short") return mainHrs < 5;
                        if (durationFilter === "regular") return mainHrs >= 5 && mainHrs <= 20;
                        if (durationFilter === "epic") return mainHrs > 20;
                        return true;
                    });
                }

                return filtered;
            }, [apps, collections, selectedCollection, installedOnly, unplayedOnly, onlyGames, hasHltbCache, durationFilter, hltbMap]);

            const deckKey = `${selectedCollection}_${installedOnly}_${unplayedOnly}_${onlyGames}_${hasHltbCache ? durationFilter : "all"}`;
            const lastDeckKeyRef = useRef("");

            useEffect(() => {
                if (!candidates || candidates.length === 0) {
                    setFanDeckGames([]);
                    return;
                }
                if (shufflePhase !== "idle") return;

                if (fanDeckGames.length === 5 && lastDeckKeyRef.current === deckKey) {
                    return;
                }

                lastDeckKeyRef.current = deckKey;
                const shuffled = [...candidates].sort(() => 0.5 - Math.random());
                const five = [];
                for (let i = 0; i < 5; i++) {
                    five.push(shuffled[i % shuffled.length]);
                }
                setFanDeckGames(five);
                setWinnerGame(null);
            }, [candidates, shufflePhase, deckKey, fanDeckGames.length]);

            const timersRef = useRef([]);
            const cycleIntervalRef = useRef(null);
            const clearAllTimers = () => {
                timersRef.current.forEach(t => {
                    clearTimeout(t);
                    clearInterval(t);
                });
                timersRef.current = [];
                if (cycleIntervalRef.current) {
                    clearInterval(cycleIntervalRef.current);
                    cycleIntervalRef.current = null;
                }
            };

            const isShuffling = shufflePhase !== "idle" && shufflePhase !== "reveal";
            const isLimitReached = maxShuffles > 0 && shufflesCount >= maxShuffles;
            const isOptionsLocked = shufflesCount > 0 || isShuffling;

            const handleSelectHistory = useCallback((g) => {
                if (isShuffling) return;
                setWinnerGame(g);
                setShufflePhase("reveal");
                setFanDeckGames(prev => {
                    const next = [...prev];
                    next[2] = g;
                    return next;
                });
            }, [isShuffling]);

            const handleShuffleDeck = useCallback(() => {
                if (candidates.length === 0 || isShuffling || isLimitReached) return;

                setShufflesCount(c => c + 1);
                clearAllTimers();
                ensureCustomStyles();

                const chosen = candidates[Math.floor(Math.random() * candidates.length)];
                const others = candidates.filter(c => c.appid !== chosen.appid).sort(() => 0.5 - Math.random());
                const finalFive = [
                    others[0] || chosen,
                    others[1] || chosen,
                    chosen,
                    others[2] || chosen,
                    others[3] || chosen
                ];

                finalFive.forEach(g => preloadPoster(g.appid));

                const samplePool = [...candidates].sort(() => 0.5 - Math.random()).slice(0, 14);
                samplePool.forEach(g => preloadPoster(g.appid));

                setShufflePhase("gather");
                setWinnerGame(null);
                if (soundEnabled) playCardFlourishAudio("gather");

                const t1 = setTimeout(() => {
                    setShufflePhase("riffle");
                    if (soundEnabled) playCardFlourishAudio("riffle");

                    let cycleCount = 0;
                    const cycleInterval = setInterval(() => {
                        cycleCount++;
                        if (cycleCount > 16) {
                            clearInterval(cycleInterval);
                            if (cycleIntervalRef.current === cycleInterval) cycleIntervalRef.current = null;
                            return;
                        }
                        const r1 = samplePool[Math.floor(Math.random() * samplePool.length)];
                        const r2 = samplePool[Math.floor(Math.random() * samplePool.length)];
                        const r3 = samplePool[Math.floor(Math.random() * samplePool.length)];
                        const r4 = samplePool[Math.floor(Math.random() * samplePool.length)];
                        const r5 = samplePool[Math.floor(Math.random() * samplePool.length)];
                        setFanDeckGames([r1, r2, r3, r4, r5]);
                    }, 75);

                    cycleIntervalRef.current = cycleInterval;
                    timersRef.current.push(cycleInterval);
                }, 220);
                timersRef.current.push(t1);

                const t2 = setTimeout(() => {
                    if (cycleIntervalRef.current) {
                        clearInterval(cycleIntervalRef.current);
                        cycleIntervalRef.current = null;
                    }
                    setShufflePhase("bridge");
                    if (soundEnabled) playCardFlourishAudio("snap");
                    setFanDeckGames(finalFive);
                }, 1500);
                timersRef.current.push(t2);

                const t3 = setTimeout(() => {
                    if (cycleIntervalRef.current) {
                        clearInterval(cycleIntervalRef.current);
                        cycleIntervalRef.current = null;
                    }
                    setFanDeckGames(finalFive);
                    setWinnerGame(chosen);
                    setShufflePhase("reveal");
                    setShuffleHistory(prev => {
                        const filtered = prev.filter(g => g.appid !== chosen.appid);
                        return [chosen, ...filtered].slice(0, 5);
                    });
                    if (soundEnabled) playCardFlourishAudio("reveal");
                }, 1780);
                timersRef.current.push(t3);

            }, [candidates, isShuffling, soundEnabled]);

            useEffect(() => {
                return () => clearAllTimers();
            }, []);

            const styles = {
                wrapper: {
                    padding: "20px 24px",
                    color: "#c7d5e0",
                    fontFamily: '"Motiva Sans", "Segoe UI", Arial, sans-serif',
                    backgroundColor: "#161d26",
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "16px",
                    maxWidth: "540px",
                    margin: "0 auto",
                    boxShadow: "0 16px 50px rgba(0,0,0,0.75)",
                    border: "1px solid #233143",
                    boxSizing: "border-box"
                },
                header: {
                    position: "relative",
                    zIndex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                    borderBottom: "1px solid rgba(102,192,244,0.15)",
                    paddingBottom: "10px",
                    paddingRight: "46px"
                },
                titleGroup: {
                    display: "flex",
                    alignItems: "center",
                    gap: "10px"
                },
                titleText: {
                    fontSize: "18px",
                    fontWeight: "800",
                    color: "#ffffff",
                    letterSpacing: "0.5px",
                    margin: 0
                },
                subtitleText: {
                    fontSize: "11px",
                    color: "#8f98a0",
                    margin: 0
                },
                soundToggle: {
                    background: "rgba(0, 0, 0, 0.45)",
                    border: soundEnabled ? "1px solid rgba(102, 192, 244, 0.45)" : "1px solid #3d4450",
                    borderRadius: "16px",
                    width: "32px",
                    height: "32px",
                    padding: 0,
                    color: soundEnabled ? "#66c0f4" : "#6b7684",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    userSelect: "none"
                },
                formRow: {
                    position: "relative",
                    zIndex: 20,
                    marginBottom: "10px"
                },
                label: {
                    display: "block",
                    fontSize: "10px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    color: "#66c0f4",
                    marginBottom: "4px"
                },
                select: {
                    width: "100%",
                    padding: "9px 12px",
                    backgroundColor: "#0f161e",
                    color: "#ffffff",
                    border: "1px solid #283747",
                    borderRadius: "6px",
                    fontSize: "12px",
                    outline: "none",
                    cursor: "pointer",
                    boxSizing: "border-box"
                },
                filterBar: {
                    position: "relative",
                    zIndex: 5,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    marginBottom: "0px",
                    backgroundColor: "rgba(0,0,0,0.25)",
                    padding: "6px 12px",
                    borderRadius: "6px"
                },
                checkboxLabel: {
                    display: "inline-flex",
                    alignItems: "center",
                    fontSize: "11px",
                    color: "#c7d5e0",
                    cursor: "pointer",
                    userSelect: "none"
                },
                checkbox: {
                    marginRight: "5px",
                    accentColor: "#66c0f4",
                    cursor: "pointer"
                },
                
                stageContainer: {
                    position: "relative",
                    zIndex: 1,
                    width: "100%",
                    height: "320px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "24px 0 8px 0",
                    overflow: "visible"
                },
                shuffleButton: {
                    position: "relative",
                    zIndex: 2,
                    width: "auto",
                    minWidth: "210px",
                    padding: "10px 26px",
                    fontSize: "13px",
                    fontWeight: "800",
                    color: (isShuffling || isLimitReached) ? "#7a8b9e" : "#00d2ff",
                    letterSpacing: "0.9px",
                    textTransform: "uppercase",
                    background: (isShuffling || isLimitReached)
                        ? "rgba(12, 18, 26, 0.55)"
                        : "linear-gradient(180deg, rgba(16, 26, 38, 0.92) 0%, rgba(10, 16, 24, 0.96) 100%)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    border: (isShuffling || isLimitReached)
                        ? "1px solid rgba(255, 255, 255, 0.12)"
                        : "1.5px solid rgba(0, 210, 255, 0.85)",
                    borderRadius: "999px",
                    cursor: candidates.length === 0 || isShuffling || isLimitReached ? "not-allowed" : "pointer",
                    boxShadow: (isShuffling || isLimitReached)
                        ? "none"
                        : "0 3px 0 #0a121b, 0 4px 0 rgba(0, 210, 255, 0.35), 0 8px 18px rgba(0, 0, 0, 0.55), 0 0 14px rgba(0, 210, 255, 0.22)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "9px",
                    transition: "all 0.2s ease"
                },
                actionButtonsRow: {
                    position: "relative",
                    zIndex: 1,
                    display: "flex",
                    gap: "8px",
                    marginTop: "12px"
                },
                btnPlay: (() => {
                    const winId = winnerGame?.appid;
                    const playRgb = (winId && winnerAccent && winnerAccent.appid === winId)
                        ? winnerAccent.rgb
                        : ((winId && dominantColorCache[winId]) || (winnerGame?.isInstalled ? [133, 224, 27] : [56, 189, 248]));
                    return {
                        flex: 2,
                        padding: "11px 16px",
                        fontSize: "13px",
                        fontWeight: "800",
                        color: "#ffffff",
                        letterSpacing: "0.4px",
                        background: `linear-gradient(135deg, rgba(${playRgb[0]}, ${playRgb[1]}, ${playRgb[2]}, 0.32) 0%, rgba(${Math.round(playRgb[0] * 0.4)}, ${Math.round(playRgb[1] * 0.4)}, ${Math.round(playRgb[2] * 0.4)}, 0.46) 100%)`,
                        backdropFilter: "blur(14px)",
                        WebkitBackdropFilter: "blur(14px)",
                        border: `1.5px solid rgba(${playRgb[0]}, ${playRgb[1]}, ${playRgb[2]}, 0.68)`,
                        borderRadius: "9px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "7px",
                        boxShadow: `0 4px 16px rgba(0, 0, 0, 0.45), 0 0 12px rgba(${playRgb[0]}, ${playRgb[1]}, ${playRgb[2]}, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.14)`,
                        textShadow: "0 1px 3px rgba(0, 0, 0, 0.5)"
                    };
                })(),
                btnSecondary: {
                    flex: 1,
                    padding: "11px 12px",
                    fontSize: "12px",
                    fontWeight: "700",
                    color: "#c7d5e0",
                    background: "rgba(10, 15, 22, 0.66)",
                    backdropFilter: "blur(14px)",
                    WebkitBackdropFilter: "blur(14px)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    borderRadius: "9px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px"
                }
            };

            const buttonLabel = useMemo(() => {
                if (candidates.length === 0) return "Deck is Empty";
                if (isShuffling) return "Shuffling...";
                if (isLimitReached) return "No Draws Left";
                const base = shufflePhase === "reveal" ? "REDRAW" : "DRAW A CARD";
                if (maxShuffles > 0) return `${base} (${maxShuffles - shufflesCount} left)`;
                return base;
            }, [isShuffling, candidates.length, isLimitReached, maxShuffles, shufflesCount, shufflePhase]);

            return h("div", { style: styles.wrapper },
                h("div", {
                    style: {
                        position: "absolute",
                        top: "-30px",
                        left: "-30px",
                        right: "-30px",
                        bottom: "-30px",
                        backgroundImage: (shufflePhase === "reveal" && winnerGame?.appid)
                            ? `url("${getPosterUrls(winnerGame.appid)[0]}")`
                            : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        filter: "blur(22px) saturate(190%) brightness(0.85)",
                        transform: "scale(1.12)",
                        opacity: (shufflePhase === "reveal" && winnerGame?.appid) ? 0.85 : 0,
                        transition: "opacity 0.8s ease, background-image 0.5s ease",
                        zIndex: 0,
                        pointerEvents: "none"
                    }
                }),
                h("div", {
                    style: {
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: (shufflePhase === "reveal" && winnerGame?.appid)
                            ? "radial-gradient(ellipse at center, rgba(16, 23, 32, 0.25) 0%, rgba(16, 23, 32, 0.65) 100%)"
                            : "transparent",
                        transition: "background 0.8s ease",
                        zIndex: 0,
                        pointerEvents: "none"
                    }
                }),
                h("div", { style: styles.header },
                    h("div", { style: styles.titleGroup },
                        h("span", { style: { fontSize: "24px" } }, "🎰"),
                        h("div", null,
                            h("h3", { style: styles.titleText }, "Steam Roulette"),
                            h("p", { style: styles.subtitleText }, "Let fate deal your next game")
                        )
                    ),
                    h("div", { style: { display: "flex", alignItems: "center", gap: "8px" } },
                        h("div", {
                            style: { position: "relative" },
                            onMouseEnter: () => setThemeHovered(true),
                            onMouseLeave: () => setThemeHovered(false)
                        },
                            h("button", {
                                className: "srp-btn-interactive srp-btn-sound",
                                style: {
                                    ...styles.soundToggle,
                                    border: themeEnabled
                                        ? (themeStatus === "playing" ? "1px solid rgba(163, 230, 53, 0.7)" : "1px solid rgba(102, 192, 244, 0.55)")
                                        : "1px solid #3d4450",
                                    color: themeEnabled
                                        ? (themeStatus === "playing" ? "#a3e635" : "#66c0f4")
                                        : "#6b7684"
                                },
                                onClick: () => setThemeEnabled(!themeEnabled)
                            },
                                h("svg", {
                                    width: "15",
                                    height: "15",
                                    viewBox: "0 0 24 24",
                                    fill: "none",
                                    stroke: "currentColor",
                                    strokeWidth: "2.1",
                                    strokeLinecap: "round",
                                    strokeLinejoin: "round"
                                },
                                    h("path", { d: "M9 18V5l12-2v13" }),
                                    h("circle", { cx: "6", cy: "18", r: "3" }),
                                    h("circle", { cx: "18", cy: "16", r: "3" }),
                                    !themeEnabled && h("line", { x1: "3", y1: "3", x2: "21", y2: "21" })
                                )
                            ),
                            themeHovered && h("div", {
                                style: {
                                    position: "absolute",
                                    top: "calc(100% + 6px)",
                                    right: 0,
                                    backgroundColor: "#101822",
                                    border: "1px solid rgba(6, 191, 255, 0.35)",
                                    borderRadius: "6px",
                                    padding: "4px 8px",
                                    fontSize: "10px",
                                    fontWeight: "600",
                                    color: "#c7d5e0",
                                    whiteSpace: "nowrap",
                                    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.85)",
                                    zIndex: 200,
                                    pointerEvents: "none"
                                }
                            }, !themeEnabled
                                ? "Game Theme: OFF"
                                : (themeStatus === "loading"
                                    ? "Searching theme..."
                                    : (themeStatus === "playing"
                                        ? `Theme: ${themeTitle}`
                                        : (themeStatus === "none" ? (themeReason ? `No theme (${themeReason})` : "No theme found") : "Game Theme: ON"))))
                        ),
                        h("div", {
                            style: { position: "relative" },
                            onMouseEnter: () => setSoundHovered(true),
                            onMouseLeave: () => setSoundHovered(false)
                        },
                            h("button", {
                                className: "srp-btn-interactive srp-btn-sound",
                                style: styles.soundToggle,
                                onClick: () => setSoundEnabled(!soundEnabled)
                            },
                                soundEnabled
                                    ? h("svg", {
                                        width: "15",
                                        height: "15",
                                        viewBox: "0 0 24 24",
                                        fill: "none",
                                        stroke: "currentColor",
                                        strokeWidth: "2.1",
                                        strokeLinecap: "round",
                                        strokeLinejoin: "round"
                                    },
                                        h("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }),
                                        h("path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }),
                                        h("path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" })
                                    )
                                    : h("svg", {
                                        width: "15",
                                        height: "15",
                                        viewBox: "0 0 24 24",
                                        fill: "none",
                                        stroke: "currentColor",
                                        strokeWidth: "2.1",
                                        strokeLinecap: "round",
                                        strokeLinejoin: "round"
                                    },
                                        h("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }),
                                        h("line", { x1: "23", y1: "9", x2: "17", y2: "15" }),
                                        h("line", { x1: "17", y1: "9", x2: "23", y2: "15" })
                                    )
                            ),
                            soundHovered && h("div", {
                                style: {
                                    position: "absolute",
                                    top: "calc(100% + 6px)",
                                    right: 0,
                                    backgroundColor: "#101822",
                                    border: "1px solid rgba(6, 191, 255, 0.35)",
                                    borderRadius: "6px",
                                    padding: "4px 8px",
                                    fontSize: "10px",
                                    fontWeight: "600",
                                    color: "#c7d5e0",
                                    whiteSpace: "nowrap",
                                    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.85)",
                                    zIndex: 200,
                                    pointerEvents: "none"
                                }
                            }, soundEnabled ? "Sound Effects: ON" : "Sound Effects: OFF")
                        )
                    )
                ),

                h("div", { style: styles.formRow },
                    h("div", {
                        style: {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: "4px"
                        }
                    },
                        h("label", { style: { ...styles.label, marginBottom: 0 } }, "SOURCE DECK"),
                        h("span", { style: { fontSize: "11px", color: "#66c0f4", fontWeight: "700" } },
                            `${candidates.length} Games`
                        )
                    ),
                    h(CustomDeckDropdown, {
                        value: selectedCollection,
                        disabled: isOptionsLocked,
                        options: collections.length === 0
                            ? [{ value: "", label: "No Steam Collections Found" }]
                            : collections.map(c => ({ value: c.id, label: c.name })),
                        onChange: val => {
                            setSelectedCollection(val);
                        }
                    })
                ),

                h("div", {
                    style: styles.filterBar,
                    onMouseEnter: () => setFilterHovered(true),
                    onMouseLeave: () => setFilterHovered(false)
                },
                    isOptionsLocked && filterHovered && h("div", {
                        style: {
                            position: "absolute",
                            bottom: "calc(100% + 6px)",
                            left: "50%",
                            transform: "translateX(-50%)",
                            backgroundColor: "#101822",
                            border: "1px solid rgba(255, 200, 59, 0.45)",
                            borderRadius: "6px",
                            padding: "5px 10px",
                            fontSize: "10px",
                            fontWeight: "700",
                            color: "#ffc83b",
                            whiteSpace: "nowrap",
                            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.85)",
                            zIndex: 250,
                            pointerEvents: "none"
                        }
                    }, "Filters locked during active roll session"),
                    h(CustomCheckbox, {
                        checked: installedOnly,
                        label: "Installed",
                        disabled: isOptionsLocked,
                        onChange: val => {
                            setInstalledOnly(val);
                        }
                    }),
                    h(CustomCheckbox, {
                        checked: unplayedOnly,
                        label: "Unplayed",
                        disabled: isOptionsLocked,
                        onChange: val => {
                            setUnplayedOnly(val);
                        }
                    }),
                    h("div", {
                        style: {
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "11px",
                            color: "#8f98a0"
                        }
                    },
                        h("span", { style: { color: "#c7d5e0", fontWeight: "600", opacity: isOptionsLocked ? 0.48 : 1 } }, "Draws:"),
                        h(CustomMiniDropdown, {
                            value: maxShuffles,
                            disabled: isOptionsLocked,
                            options: [
                                { value: 3, label: "3 Draws" },
                                { value: 5, label: "5 Draws" },
                                { value: 10, label: "10 Draws" },
                                { value: 0, label: "Unlimited" }
                            ],
                            onChange: val => {
                                setMaxShuffles(Number(val));
                            }
                        })
                    ),
                    hasHltbCache && h("div", {
                        style: {
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "11px",
                            color: "#8f98a0"
                        }
                    },
                        h("span", { style: { color: "#c7d5e0", fontWeight: "600", opacity: isOptionsLocked ? 0.48 : 1 } }, "Length:"),
                        h(CustomMiniDropdown, {
                            value: durationFilter,
                            alignRight: true,
                            disabled: isOptionsLocked,
                            options: [
                                { value: "all", label: "All" },
                                { value: "short", label: "Short (<5h)" },
                                { value: "regular", label: "Medium (5-20h)" },
                                { value: "epic", label: "Long (>20h)" }
                            ],
                            onChange: val => {
                                setDurationFilter(val);
                            }
                        })
                    )
                ),

                h("div", { style: styles.stageContainer, className: "srp-stage" },
                    candidates.length === 0 && apps.length > 0
                        ? h("div", {
                            style: {
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                textAlign: "center",
                                padding: "24px 20px",
                                borderRadius: "12px",
                                backgroundColor: "rgba(16, 23, 32, 0.72)",
                                border: "1px dashed rgba(102, 192, 244, 0.3)",
                                maxWidth: "300px",
                                gap: "8px"
                            }
                        },
                            h("span", { style: { fontSize: "26px", opacity: 0.7 } }, "🎰"),
                            h("div", { style: { fontSize: "13px", fontWeight: "700", color: "#ffffff" } }, "No Games Match Your Filters"),
                            h("div", { style: { fontSize: "11px", color: "#8f98a0", lineHeight: "1.4" } },
                                "Try adjusting your collection, Installed, Unplayed, or Length filter."
                            ),
                            !isOptionsLocked && h("button", {
                                onClick: () => {
                                    setInstalledOnly(false);
                                    setUnplayedOnly(false);
                                    setDurationFilter("all");
                                },
                                style: {
                                    marginTop: "4px",
                                    padding: "6px 14px",
                                    borderRadius: "6px",
                                    border: "1px solid #06BFFF",
                                    backgroundColor: "rgba(6, 191, 255, 0.14)",
                                    color: "#06BFFF",
                                    fontSize: "11px",
                                    fontWeight: "700",
                                    cursor: "pointer"
                                }
                            }, "Reset Filters")
                        )
                        : fanDeckGames.map((game, idx) => {
                            const isCenter = idx === 2;
                            const isWinner = winnerGame ? (winnerGame.appid === game?.appid && isCenter) : false;

                            return h(PosterCardItem, {
                                key: `card-${idx}`,
                                game: game,
                                index: idx,
                                totalCards: fanDeckGames.length,
                                shufflePhase: shufflePhase,
                                isWinner: isWinner,
                                hltbInfo: game ? hltbMap[String(game.appid)] : null,
                                playerCount: game ? playerCounts[game.appid] : undefined,
                                reviewInfo: game ? reviewMap[game.appid] : undefined,
                                onAccentReady: isWinner ? handleAccentReady : undefined
                            });
                        })
                ),

                h("div", {
                    style: {
                        position: "relative",
                        zIndex: 4,
                        display: "flex",
                        justifyContent: "center",
                        margin: "2px 0 14px 0"
                    }
                },
                    h("button", {
                        className: "srp-btn-interactive srp-dealer-pill",
                        style: styles.shuffleButton,
                        disabled: candidates.length === 0 || isShuffling || isLimitReached,
                        onClick: handleShuffleDeck
                    },
                        h("svg", {
                            width: "19",
                            height: "19",
                            viewBox: "0 0 24 24",
                            fill: "none",
                            stroke: "currentColor",
                            strokeWidth: "1.9",
                            strokeLinecap: "round",
                            strokeLinejoin: "round",
                            style: { flexShrink: 0 }
                        },
                            h("rect", { className: "srp-fan-left", x: "3", y: "5", width: "9", height: "13", rx: "1.8", transform: "rotate(-14 7.5 11.5)", fill: "rgba(10, 16, 24, 0.85)" }),
                            h("rect", { className: "srp-fan-right", x: "12", y: "5", width: "9", height: "13", rx: "1.8", transform: "rotate(14 16.5 11.5)", fill: "rgba(10, 16, 24, 0.85)" }),
                            h("rect", { x: "7.5", y: "4", width: "9", height: "14", rx: "1.8", fill: "rgba(16, 26, 38, 0.96)" })
                        ),
                        buttonLabel
                    )
                ),

                shuffleHistory.length > 0 && h("div", {
                    style: {
                        position: "relative",
                        zIndex: 15,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        backgroundColor: "rgba(10, 16, 24, 0.65)",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        border: isLimitReached ? "1.5px solid #ffc83b" : "1.5px solid rgba(245, 158, 11, 0.40)",
                        borderRadius: "10px",
                        padding: "7px 12px",
                        marginBottom: "0px",
                        boxShadow: isLimitReached
                            ? "0 0 16px rgba(255, 200, 59, 0.45), inset 0 0 8px rgba(255, 200, 59, 0.12)"
                            : "0 0 10px rgba(245, 158, 11, 0.18), inset 0 0 6px rgba(245, 158, 11, 0.05)"
                    }
                },
                    h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } },
                        h("span", {
                            style: {
                                fontSize: "10px",
                                fontWeight: "800",
                                textTransform: "uppercase",
                                letterSpacing: "0.6px",
                                color: isLimitReached ? "#ffc83b" : "#f59e0b"
                            }
                        }, isLimitReached ? "Pick Your Winner:" : "Recent Draws:"),
                        maxShuffles > 0 && h("span", {
                            style: {
                                fontSize: "10px",
                                color: isLimitReached ? "#ffc83b" : "rgba(245, 158, 11, 0.75)",
                                fontWeight: "700"
                            }
                        }, `(${shufflesCount}/${maxShuffles})`)
                    ),
                    h("div", { style: { display: "flex", gap: "6px", alignItems: "center" } },
                        shuffleHistory.map((g) => {
                            return h(RecentThumbnailItem, {
                                key: `hist-${g.appid}`,
                                game: g,
                                isSelected: winnerGame?.appid === g.appid,
                                onClick: () => handleSelectHistory(g)
                            });
                        })
                    )
                ),

                shufflePhase === "reveal" && winnerGame && h("div", { style: styles.actionButtonsRow },
                    winnerGame.isInstalled
                        ? h("button", {
                            className: "srp-btn-interactive",
                            style: styles.btnPlay,
                            onClick: () => launchGame(winnerGame.appid)
                        },
                            h("svg", {
                                width: "13",
                                height: "13",
                                viewBox: "0 0 24 24",
                                fill: "currentColor"
                            },
                                h("polygon", { points: "5 3 19 12 5 21 5 3" })
                            ),
                            "Play Now"
                        )
                        : h("button", {
                            className: "srp-btn-interactive",
                            style: styles.btnPlay,
                            onClick: () => installGame(winnerGame.appid)
                        },
                            h("svg", {
                                width: "14",
                                height: "14",
                                viewBox: "0 0 24 24",
                                fill: "none",
                                stroke: "currentColor",
                                strokeWidth: "2.4",
                                strokeLinecap: "round",
                                strokeLinejoin: "round"
                            },
                                h("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
                                h("polyline", { points: "7 10 12 15 17 10" }),
                                h("line", { x1: "12", y1: "15", x2: "12", y2: "3" })
                            ),
                            "Install"
                        ),
                    h("button", {
                        className: "srp-btn-interactive srp-btn-secondary",
                        style: styles.btnSecondary,
                        onClick: () => navigateToGame(winnerGame.appid)
                    },
                        h("svg", {
                            width: "13",
                            height: "13",
                            viewBox: "0 0 24 24",
                            fill: "none",
                            stroke: "currentColor",
                            strokeWidth: "2.2",
                            strokeLinecap: "round",
                            strokeLinejoin: "round"
                        },
                            h("path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }),
                            h("polyline", { points: "15 3 21 3 21 9" }),
                            h("line", { x1: "10", y1: "14", x2: "21", y2: "3" })
                        ),
                        "Details"
                    )
                )
            );
        }

        function injectFloatingQuickButton(doc) {
            try {
                if (!doc || !doc.body || doc.getElementById("steam-roulette-fab-root")) return;

                const root = doc.createElement("div");
                root.id = "steam-roulette-fab-root";
                doc.body.appendChild(root);

                function ModalWrapper() {
                    const [isOpen, setIsOpen] = useState(false);
                    const [pos, setPos] = useState({ visible: false, left: 16, bottom: 45, width: 250 });

                    useEffect(() => {
                        const handleKey = (e) => {
                            if (e.key === "Escape" && isOpen) setIsOpen(false);
                        };
                        window.addEventListener("keydown", handleKey);
                        return () => window.removeEventListener("keydown", handleKey);
                    }, [isOpen]);

                    useEffect(() => {
                        const hideBtn = () => {
                            setPos(prev => (prev.visible ? { ...prev, visible: false } : prev));
                        };

                        const updatePos = () => {
                            try {
                                const oldDock = doc.querySelector(".srp-sidebar-dock");
                                if (oldDock) oldDock.remove();

                                const anchor = doc.querySelector('a[href$="/library/home"]') || doc.querySelector('a[href$="/library/collections"]');
                                if (!anchor) {
                                    hideBtn();
                                    return;
                                }
                                const anchorRect = anchor.getBoundingClientRect();
                                if (anchorRect.width <= 0 || anchorRect.height <= 0) {
                                    hideBtn();
                                    return;
                                }

                                let sidebar = null;
                                let borderedSidebar = null;
                                let cur = anchor.parentElement;
                                while (cur && cur !== doc.body) {
                                    const r = cur.getBoundingClientRect();
                                    if (r.width >= 180 && r.width <= 520 && r.height >= 250) {
                                        sidebar = cur;
                                        const st = (doc.defaultView || window).getComputedStyle(cur);
                                        if ((parseFloat(st.borderLeftWidth) > 0 && parseFloat(st.borderBottomWidth) > 0) || (st.borderRadius && st.borderRadius !== "0px" && st.backgroundColor && st.backgroundColor !== "rgba(0, 0, 0, 0)")) {
                                            borderedSidebar = cur;
                                        }
                                    } else if (r.width > 550) {
                                        break;
                                    }
                                    cur = cur.parentElement;
                                }
                                sidebar = borderedSidebar || sidebar;

                                if (!sidebar) {
                                    hideBtn();
                                    return;
                                }

                                const rect = sidebar.getBoundingClientRect();
                                if (rect.width < 150 || rect.height < 250) {
                                    hideBtn();
                                    return;
                                }

                                const cs = (doc.defaultView || window).getComputedStyle(sidebar);
                                const bL = parseFloat(cs.borderLeftWidth) || 0;
                                const bR = parseFloat(cs.borderRightWidth) || 0;
                                const bB = parseFloat(cs.borderBottomWidth) || 0;

                                const divs = sidebar.querySelectorAll("div");
                                for (const el of divs) {
                                    const st = (doc.defaultView || window).getComputedStyle(el);
                                    const er = el.getBoundingClientRect();
                                    if ((st.overflowY === "auto" || st.overflowY === "scroll" || el.scrollHeight > el.clientHeight + 20) && er.height > 180 && er.top > anchorRect.bottom + 25) {
                                        const maxH = Math.max(120, Math.round(rect.bottom - bB - er.top - 54));
                                        el.style.setProperty("max-height", `${maxH}px`, "important");
                                        el.style.setProperty("height", `${maxH}px`, "important");
                                        break;
                                    }
                                }

                                const winH = doc.defaultView?.innerHeight || window.innerHeight || 1080;
                                const nextLeft = Math.round(rect.left + bL + 8);
                                const nextWidth = Math.max(140, Math.round(rect.width - bL - bR - 16));
                                const nextBottom = Math.max(6, Math.round(winH - rect.bottom + bB + 6));

                                setPos(prev => {
                                    if (!prev.visible || Math.abs(prev.left - nextLeft) > 1 || Math.abs(prev.bottom - nextBottom) > 1 || Math.abs(prev.width - nextWidth) > 1) {
                                        return { visible: true, left: nextLeft, bottom: nextBottom, width: nextWidth };
                                    }
                                    return prev;
                                });
                            } catch (e) {}
                        };

                        updatePos();
                        const win = doc.defaultView || window;
                        win.addEventListener("resize", updatePos);

                        let ro = null;
                        try {
                            if (typeof win.ResizeObserver === "function") {
                                ro = new win.ResizeObserver(updatePos);
                                ro.observe(doc.body);
                            }
                        } catch (e) {}

                        const timer = setInterval(updatePos, 250);
                        return () => {
                            clearInterval(timer);
                            win.removeEventListener("resize", updatePos);
                            if (ro) ro.disconnect();
                        };
                    }, []);

                    const dockStyle = {
                        position: "fixed",
                        bottom: `${pos.bottom}px`,
                        left: `${pos.left}px`,
                        width: `${pos.width}px`,
                        height: "44px",
                        zIndex: 9999,
                        padding: "6px 0 0 0",
                        boxSizing: "border-box",
                        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                        backgroundColor: "transparent",
                        display: "flex",
                        alignItems: "center"
                    };

                    const fabStyle = {
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        background: "linear-gradient(135deg, rgba(22, 32, 44, 0.92) 0%, rgba(15, 22, 31, 0.96) 100%)",
                        border: "1px solid rgba(102, 192, 244, 0.45)",
                        color: "#66c0f4",
                        fontWeight: "700",
                        fontSize: "13px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        boxSizing: "border-box",
                        transition: "all 0.18s ease"
                    };

                    const backdropStyle = {
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        backgroundColor: "rgba(0, 0, 0, 0.82)",
                        zIndex: 100000,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "20px",
                        boxSizing: "border-box"
                    };

                    const modalStyle = {
                        position: "relative",
                        maxHeight: "95vh",
                        overflowY: "auto",
                        width: "100%",
                        maxWidth: "540px"
                    };

                    const closeBtnStyle = {
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: "rgba(0,0,0,0.65)",
                        border: "1px solid #3d4450",
                        color: "#ffffff",
                        fontSize: "16px",
                        cursor: "pointer",
                        width: "32px",
                        height: "32px",
                        borderRadius: "16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 10
                    };

                    return h("div", null,
                        pos.visible && h("div", { style: dockStyle },
                            h("button", {
                                style: fabStyle,
                                title: "Steam Roulette",
                                onClick: () => setIsOpen(true)
                            },
                                h("span", { style: { fontSize: "15px", lineHeight: "1" } }, "🎰"),
                                "Steam Roulette"
                            )
                        ),

                        isOpen && h("div", {
                            style: backdropStyle,
                            onClick: (e) => {
                                if (e.target === e.currentTarget) setIsOpen(false);
                            }
                        },
                            h("div", { style: modalStyle },
                                h("button", {
                                    style: closeBtnStyle,
                                    onClick: () => setIsOpen(false)
                                }, "✕"),
                                h(RandomPickerUI, null)
                            )
                        )
                    );
                }

                safeRender(h(ModalWrapper, null), root);
            } catch (err) {
                console.error("[SteamRoulette] injectFloatingQuickButton error:", err);
            }
        }

        const definePlugin = MILLENNIUM_API.definePlugin(async () => {
            console.log("[SteamRoulette] Initializing 3D Card Fan Magician Shuffler...");

            try {
                if (typeof document !== "undefined" && document.body) {
                    injectFloatingQuickButton(document);
                }

                if (MILLENNIUM_API.Millennium && typeof MILLENNIUM_API.Millennium.AddWindowCreateHook === "function") {
                    MILLENNIUM_API.Millennium.AddWindowCreateHook(async (e) => {
                        try {
                            if (e && e.m_strName === "SP Desktop_uid0") {
                                const checkDoc = () => {
                                    if (e.m_popup && e.m_popup.document && e.m_popup.document.body) {
                                        injectFloatingQuickButton(e.m_popup.document);
                                    } else {
                                        setTimeout(checkDoc, 300);
                                    }
                                };
                                checkDoc();
                            }
                        } catch (err) {
                            console.error("[SteamRoulette] Window hook error:", err);
                        }
                    });
                }
            } catch (err) {
                console.error("[SteamRoulette] definePlugin setup error:", err);
            }

            return {};
        });

        exports.default = definePlugin;
        Object.defineProperty(exports, "__esModule", { value: true });
        return exports;
    }({}, window.MILLENNIUM_API, window.SP_REACTDOM, window.SP_REACT);
};

async function ExecutePluginModule() {
    try {
        let entry = PluginEntryPointMain();
        Object.assign(window.PLUGIN_LIST[pluginName], {
            ...entry,
            __millennium_internal_plugin_name_do_not_use_or_change__: pluginName
        });
        let panel = await entry.default();
        if (panel && panel.title && panel.content) {
            window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS[pluginName] = panel;
        }
        if (typeof MILLENNIUM_BACKEND_IPC !== "undefined" && MILLENNIUM_BACKEND_IPC.postMessage) {
            MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName: pluginName });
        }
    } catch (err) {
        console.error("[SteamRoulette] ExecutePluginModule error:", err);
    }
}
ExecutePluginModule();
