local logger = require("logger")
local millennium = require("millennium")
local json = require("json")
local http = require("http")
local ok_fs, fs = pcall(require, "fs")
if not ok_fs then fs = nil end

local player_count_cache = {}
local theme_cache = {}

local function url_encode(str)
    if not str then return "" end
    str = tostring(str):gsub("\n", "\r\n")
    str = str:gsub("([^%w %-%_%.%~])", function(c)
        return string.format("%%%02X", string.byte(c))
    end)
    str = str:gsub(" ", "+")
    return str
end

local function url_encode_path(str)
    if not str then return "" end
    return (tostring(str):gsub("([^%w%-%_%.%~/])", function(c)
        return string.format("%%%02X", string.byte(c))
    end))
end

local function clean_game_name(name)
    local s = tostring(name or "")
    s = s:gsub("[\194\174\226\132\162\194\169]", "")
    s = s:gsub("[^%w%s]", " ")
    s = s:gsub("%s+", " "):gsub("^%s+", ""):gsub("%s+$", "")
    return s
end
local review_cache = {}

local function read_json_file(path)
    local file = io.open(path, "r")
    if not file then
        return nil
    end
    local content = file:read("*a")
    file:close()
    if not content or content == "" then
        return nil
    end
    local ok, parsed = pcall(json.decode, content)
    if not ok or type(parsed) ~= "table" then
        return nil
    end
    return parsed
end

local function round_tenths(num)
    return math.floor(num * 10 + 0.5) / 10
end

local function fetch_player_count(id)
    local now = os.time()
    local cached = player_count_cache[id]
    if cached and (now - cached.ts) < 60 then
        return cached.count
    end

    local url = "https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=" .. tostring(id)
    local res, err = http.get(url, { timeout = 4 })
    if not res or res.status ~= 200 or not res.body then
        return nil
    end

    local decoded_ok, parsed = pcall(json.decode, res.body)
    if decoded_ok and type(parsed) == "table" and type(parsed.response) == "table" and parsed.response.result == 1 and parsed.response.player_count ~= nil then
        local count = tonumber(parsed.response.player_count) or 0
        player_count_cache[id] = { count = count, ts = now }
        return count
    end

    return nil
end

local function fetch_store_review(id)
    local now = os.time()
    local cached = review_cache[id]
    if cached and (now - cached.ts) < 300 then
        return cached.data
    end

    local url = "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=%7B%22ids%22%3A%5B%7B%22appid%22%3A" .. tostring(id) .. "%7D%5D%2C%22context%22%3A%7B%22language%22%3A%22english%22%2C%22country_code%22%3A%22US%22%7D%2C%22data_request%22%3A%7B%22include_reviews%22%3Atrue%7D%7D"
    local res, err = http.get(url, { timeout = 4 })
    if not res or res.status ~= 200 or not res.body then
        return nil
    end

    local decoded_ok, parsed = pcall(json.decode, res.body)
    if decoded_ok and type(parsed) == "table" and type(parsed.response) == "table" and type(parsed.response.store_items) == "table" then
        local item = parsed.response.store_items[1]
        if type(item) == "table" and type(item.reviews) == "table" then
            local sum = item.reviews.summary_filtered or item.reviews.summary_unfiltered
            if type(sum) == "table" and tonumber(sum.review_count) and tonumber(sum.review_count) > 0 and sum.percent_positive ~= nil then
                local out = {
                    pct = tonumber(sum.percent_positive),
                    desc = tostring(sum.review_score_label or ""),
                    total = tonumber(sum.review_count)
                }
                review_cache[id] = { data = out, ts = now }
                return out
            end
        end
    end

    return nil
end

function GetGameMeta(arg)
    local ok, result = pcall(function()
        local id = tonumber(type(arg) == "table" and arg.app_id or arg)
        if not id or id <= 0 then
            return json.encode({ count = nil, review = nil })
        end

        local count = fetch_player_count(id)
        local review = fetch_store_review(id)
        return json.encode({
            count = count,
            review = review
        })
    end)

    if not ok then
        logger:error("[SteamRoulette] GetGameMeta error: " .. tostring(result))
        return json.encode({ count = nil, review = nil })
    end

    return result
end

local function score_ia_doc(doc_title, game_clean)
    local t = clean_game_name(doc_title):lower()
    local g = game_clean:lower()
    if t == "" or g == "" then return -100 end
    local pt = " " .. t .. " "
    local pg = " " .. g .. " "
    local t_nt = t:gsub("^the%s+", "")
    local g_nt = g:gsub("^the%s+", "")
    local score = 0
    if pt:find(pg, 1, true) then
        if t:sub(1, #g) == g or t_nt:sub(1, #g_nt) == g_nt then
            score = score + 125
        else
            score = score + 30
        end
    else
        local hits, total = 0, 0
        for w in g:gmatch("%S+") do
            if #w >= 2 then
                total = total + 1
                if pt:find(" " .. w .. " ", 1, true) then hits = hits + 1 end
            end
        end
        if total == 0 or hits < total then return -50 end
        score = score + 50
    end
    if pt:find(" soundtrack ", 1, true) or pt:find(" ost ", 1, true) or pt:find(" score ", 1, true) or pt:find(" theme ", 1, true) or pt:find(" video game ", 1, true) or pt:find(" game ", 1, true) then
        score = score + 40
    end
    if pt:find(" podcast ", 1, true) or pt:find(" review ", 1, true) or pt:find(" interview ", 1, true) or pt:find(" episode ", 1, true) or pt:find(" painel ", 1, true) or pt:find(" symph ", 1, true) or pt:find(" symphony ", 1, true) or pt:find(" concerto ", 1, true) or pt:find(" sonata ", 1, true) then
        score = score - 120
    end
    return score
end

local function score_ia_track(name, title)
    local lower = " " .. tostring(title or name or ""):lower() .. " "
    local score = 0
    if lower:find("main theme", 1, true) then score = score + 60
    elseif lower:find("theme", 1, true) then score = score + 45
    elseif lower:find("main menu", 1, true) then score = score + 40
    elseif lower:find("title", 1, true) then score = score + 35
    elseif lower:find("opening", 1, true) or lower:find("intro", 1, true) then score = score + 25
    end
    if tostring(name):match("^%D*0?1[%.%s%-_]") then score = score + 15 end
    if lower:find("sfx", 1, true) or lower:find("voice", 1, true) or lower:find("unused", 1, true) then score = score - 30 end
    return score
end

local function try_gts_plugin_cache(id, fallback_title)
    if not id or id <= 0 then return nil end
    local base = millennium.get_install_path() .. "/plugins/game-theme-song-data"
    local loopback = "https://steamloopback.host/game_theme_song/"
    local key = tostring(id)

    local custom = read_json_file(base .. "/custom.json")
    if custom and type(custom[key]) == "table" and custom[key].file then
        return {
            url = loopback .. tostring(custom[key].file),
            title = tostring(custom[key].title or fallback_title or ""),
            source = "GTS Cache"
        }
    end

    local gts_cache = read_json_file(base .. "/cache.json")
    if gts_cache and type(gts_cache[key]) == "table" and not gts_cache[key].not_found then
        local entry = gts_cache[key]
        if entry.file and entry.file ~= "" then
            return {
                url = loopback .. tostring(entry.file),
                title = tostring(entry.title or fallback_title or ""),
                source = "GTS Cache"
            }
        elseif entry.url and entry.url ~= "" then
            return {
                url = tostring(entry.url),
                title = tostring(entry.title or fallback_title or ""),
                source = "GTS Cache"
            }
        end
    end

    return nil
end

local function collect_steam_libraries()
    local libs = {}
    local seen = {}
    if not millennium.steam_path then return libs end
    local root = tostring(millennium.steam_path()):gsub("\\", "/"):gsub("/+$", "")
    if root ~= "" then
        seen[root:lower()] = true
        libs[#libs + 1] = root
    end
    local f = io.open(root .. "/steamapps/libraryfolders.vdf", "r")
    if f then
        local content = f:read("*a")
        f:close()
        if content then
            for p in content:gmatch('"path"%s*"([^"]+)"') do
                local norm = p:gsub("\\\\", "/"):gsub("\\", "/"):gsub("/+$", "")
                if norm ~= "" and not seen[norm:lower()] then
                    seen[norm:lower()] = true
                    libs[#libs + 1] = norm
                end
            end
        end
    end
    return libs
end

local function find_audio_files_in(dir, depth, out)
    if not fs or not fs.list or depth > 2 then return end
    local ok_l, entries = pcall(fs.list, dir)
    if not ok_l or type(entries) ~= "table" then return end
    for _, e in ipairs(entries) do
        if type(e) == "table" and e.name and e.path then
            if e.is_directory then
                find_audio_files_in(tostring(e.path), depth + 1, out)
            else
                local ext = tostring(e.name):lower():match("%.([a-z0-9]+)$")
                if ext == "mp3" or ext == "ogg" or ext == "m4a" or ext == "flac" or ext == "wav" then
                    out[#out + 1] = { name = tostring(e.name), path = tostring(e.path), ext = ext }
                end
            end
        end
    end
end

local function copy_audio_file(src, dst)
    local inf = io.open(src, "rb")
    if not inf then return false end
    local data = inf:read("*a")
    inf:close()
    if not data or data == "" then return false end
    local outf = io.open(dst, "wb")
    if not outf then return false end
    outf:write(data)
    outf:close()
    return true
end

local function try_steam_local_ost(id, raw_name)
    if not fs or not fs.list or not millennium.steam_path then return nil end
    local target = clean_game_name(raw_name):lower()
    if #target < 3 then return nil end

    local libs = collect_steam_libraries()
    local best_file, best_score = nil, -999
    for _, lib in ipairs(libs) do
        local ok_l, entries = pcall(fs.list, lib .. "/steamapps/music")
        if ok_l and type(entries) == "table" then
            for _, e in ipairs(entries) do
                if type(e) == "table" and e.is_directory and e.name and e.path then
                    local dname = clean_game_name(e.name):lower()
                    if dname:find(target, 1, true) then
                        local files = {}
                        find_audio_files_in(tostring(e.path), 1, files)
                        for _, f in ipairs(files) do
                            local sc = score_ia_track(f.name, f.name)
                            if not best_file or sc > best_score then
                                best_file = f
                                best_score = sc
                            end
                        end
                    end
                end
            end
        end
    end

    if best_file then
        local steam_root = tostring(millennium.steam_path()):gsub("\\", "/"):gsub("/+$", "")
        local audio_dir = steam_root .. "/steamui/steam_roulette_audio"
        if fs.create_directories then pcall(fs.create_directories, audio_dir) end
        local fname = tostring(id > 0 and id or "ost") .. "." .. best_file.ext
        local dst = audio_dir .. "/" .. fname
        if copy_audio_file(best_file.path, dst) then
            local title = tostring(best_file.name:gsub("%.%w+$", ""))
            return {
                url = "https://steamloopback.host/steam_roulette_audio/" .. fname,
                title = title,
                source = "Steam OST"
            }
        end
    end
    return nil
end

local BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"

local function try_itunes(clean)
    if not http then return nil end
    local search_url = "https://itunes.apple.com/search?term=" .. url_encode(clean .. " soundtrack") .. "&media=music&entity=song&limit=10"
    local res = http.get(search_url, { timeout = 6, user_agent = BROWSER_UA })
    if not res or res.status ~= 200 or not res.body then return nil end

    local ok, parsed = pcall(json.decode, res.body)
    if not ok or type(parsed) ~= "table" or type(parsed.results) ~= "table" then return nil end

    local best, best_score = nil, 89
    for _, r in ipairs(parsed.results) do
        if type(r) == "table" and r.previewUrl and r.previewUrl ~= "" then
            local album_str = tostring(r.collectionName or "") .. " " .. tostring(r.artistName or "")
            local sc = score_ia_doc(album_str, clean)
            if sc >= 90 then
                local tsc = sc + score_ia_track(r.trackName, r.trackName)
                if tsc > best_score then
                    best_score = tsc
                    best = r
                end
            end
        end
    end

    if not best then return nil end
    local title = tostring(best.trackName or best.collectionName or clean)
    return { url = best.previewUrl, title = title, source = "iTunes" }
end

local function try_deezer(clean)
    if not http then return nil end
    local search_url = "https://api.deezer.com/search?q=" .. url_encode(clean .. " soundtrack") .. "&limit=10"
    local res = http.get(search_url, { timeout = 6, user_agent = BROWSER_UA })
    if not res or res.status ~= 200 or not res.body then return nil end

    local ok, parsed = pcall(json.decode, res.body)
    if not ok or type(parsed) ~= "table" or type(parsed.data) ~= "table" then return nil end

    local best, best_score = nil, 89
    for _, r in ipairs(parsed.data) do
        if type(r) == "table" and r.preview and r.preview ~= "" then
            local album_title = type(r.album) == "table" and tostring(r.album.title or "") or ""
            local artist_name = type(r.artist) == "table" and tostring(r.artist.name or "") or ""
            local sc = score_ia_doc(album_title .. " " .. artist_name, clean)
            if sc >= 90 then
                local tsc = sc + score_ia_track(r.title, r.title)
                if tsc > best_score then
                    best_score = tsc
                    best = r
                end
            end
        end
    end

    if not best then return nil end
    local title = tostring(best.title or clean)
    return { url = best.preview, title = title, source = "Deezer" }
end

local function try_archive_org(clean)
    if not http then return nil end
    local queries = {
        "title:(" .. clean .. ") AND (soundtrack OR ost OR score OR theme) AND mediatype:(audio)",
        "title:(" .. clean .. ") AND mediatype:(audio)"
    }

    local best_doc, best_score = nil, 135
    for _, q in ipairs(queries) do
        local search_url = "https://archive.org/advancedsearch.php?q=" .. url_encode(q) .. "&fl[]=identifier&fl[]=title&rows=8&output=json"
        local res = http.get(search_url, { timeout = 6, user_agent = BROWSER_UA })
        if res and res.status == 200 and res.body then
            local dok, parsed = pcall(json.decode, res.body)
            if dok and type(parsed) == "table" and type(parsed.response) == "table" and type(parsed.response.docs) == "table" then
                for _, d in ipairs(parsed.response.docs) do
                    if type(d) == "table" and d.identifier then
                        local sc = score_ia_doc(d.title, clean)
                        if sc > best_score then
                            best_score = sc
                            best_doc = d
                        end
                    end
                end
            end
        end
        if best_doc then break end
    end

    if not best_doc then return nil end

    local meta_url = "https://archive.org/metadata/" .. url_encode_path(best_doc.identifier) .. "/files"
    local mres = http.get(meta_url, { timeout = 6, user_agent = BROWSER_UA })
    if not mres or mres.status ~= 200 or not mres.body then return nil end

    local mok, mparsed = pcall(json.decode, mres.body)
    if not mok or type(mparsed) ~= "table" or type(mparsed.result) ~= "table" then return nil end

    local best_file, best_fscore = nil, -999
    for _, f in ipairs(mparsed.result) do
        if type(f) == "table" and f.name then
            local lname = tostring(f.name):lower()
            if lname:match("%.mp3$") or lname:match("%.ogg$") then
                local fsc = score_ia_track(f.name, f.title)
                if not best_file or fsc > best_fscore then
                    best_file = f
                    best_fscore = fsc
                end
            end
        end
    end

    if best_file and best_file.name then
        local track_url = "https://archive.org/download/" .. url_encode_path(best_doc.identifier) .. "/" .. url_encode_path(best_file.name)
        local track_title = tostring(best_file.title or best_file.name:gsub("%.%w+$", ""))
        return { url = track_url, title = track_title, source = "Archive.org" }
    end

    return nil
end

local function try_gamethemesongs(clean)
    if not http then return nil end
    local search_url = "https://gamethemesongs.com/search.php?q=" .. url_encode(clean)
    local res = http.get(search_url, { timeout = 6, user_agent = BROWSER_UA })
    if not res or res.status ~= 200 or not res.body then return nil end

    local best_href, best_title, best_score = nil, nil, 40
    local seen = {}
    for href, inner in res.body:gmatch('<a[^>]+href="(/[^"]+%.html)"[^>]*>(.-)</a>') do
        if not seen[href] then
            seen[href] = true
            local text = inner:gsub("<[^>]+>", " "):gsub("%s+", " "):gsub("^%s+", ""):gsub("%s+$", "")
            text = text:gsub("%s+[%d,]+%s+plays$", "")
            local dsc = score_ia_doc(text, clean)
            if dsc >= 90 then
                local total = dsc + score_ia_track(href, text)
                if total > best_score then
                    best_score = total
                    best_href = href
                    best_title = text ~= "" and text or clean
                end
            end
        end
    end

    if not best_href then return nil end

    local page_url = "https://gamethemesongs.com" .. best_href
    local pres = http.get(page_url, { timeout = 6, user_agent = BROWSER_UA })
    if not pres or pres.status ~= 200 or not pres.body then return nil end

    local audio_path = pres.body:match('["\'](/uploads/audio/[^"\']+%.mp3)["\']')
        or pres.body:match('["\'](/uploads/audio/[^"\']+%.ogg)["\']')
        or pres.body:match('["\'](/uploads/audio/[^"\']+%.m4a)["\']')
    if not audio_path then return nil end

    return {
        url = "https://gamethemesongs.com" .. audio_path,
        title = tostring(best_title or clean),
        source = "GameThemeSongs"
    }
end

local function search_online_theme(clean)
    local hit = try_gamethemesongs(clean)
    if hit and hit.url then return hit end

    hit = try_itunes(clean)
    if hit and hit.url then return hit end

    hit = try_archive_org(clean)
    if hit and hit.url then return hit end

    hit = try_deezer(clean)
    if hit and hit.url then return hit end

    return nil
end

local function download_to_loopback(url, cache_key)
    if not url or url == "" then return nil end
    if url:match("^https://steamloopback%.host/") then return url end

    local steam_root = nil
    if millennium.steam_path then
        steam_root = tostring(millennium.steam_path())
    elseif millennium.get_install_path then
        steam_root = tostring(millennium.get_install_path()):gsub("[\\/]millennium[\\/].*$", "")
    end
    if not steam_root or steam_root == "" then return url end

    steam_root = steam_root:gsub("\\", "/"):gsub("/+$", "")
    local audio_dir = steam_root .. "/steamui/steam_roulette_audio"
    local win_dir = audio_dir:gsub("/", "\\")
    if fs and fs.create_directories then
        pcall(fs.create_directories, audio_dir)
    end

    local path_no_query = url:match("^([^?]+)") or url
    local ext = (path_no_query:lower():match("%.([a-z0-9]+)$")) or "mp3"
    if ext ~= "mp3" and ext ~= "m4a" and ext ~= "ogg" and ext ~= "wav" and ext ~= "flac" then
        ext = "mp3"
    end

    local safe_key = tostring(cache_key):gsub("[^%w_%-]", "_")
    local filename = "theme_" .. safe_key .. "." .. ext
    local dst = win_dir .. "\\" .. filename
    local loopback = "https://steamloopback.host/steam_roulette_audio/" .. filename

    local existing = io.open(dst, "rb")
    if existing then
        local sz = existing:seek("end") or 0
        existing:close()
        if sz > 1024 then
            return loopback
        end
    end

    local downloaded = false
    local dl_info = ""
    if http and type(http.download) == "function" then
        local ok_dl, dl_res, dl_err = pcall(http.download, url, dst, { timeout = 25, user_agent = BROWSER_UA })
        if ok_dl and dl_res and (dl_res.ok or (dl_res.status and dl_res.status >= 200 and dl_res.status < 400) or (dl_res.bytes_written and dl_res.bytes_written > 1024)) then
            downloaded = true
        else
            dl_info = "dl:" .. tostring(ok_dl) .. ":" .. tostring(dl_err or (type(dl_res) == "table" and dl_res.status or dl_res))
        end
    end

    if not downloaded and http and type(http.get) == "function" then
        local res, gerr = http.get(url, { timeout = 25, user_agent = BROWSER_UA })
        if res and res.status == 200 and type(res.body) == "string" and #res.body > 1024 then
            local f = io.open(dst, "wb")
            if f then
                f:write(res.body)
                f:close()
                downloaded = true
            else
                dl_info = dl_info .. "|open_fail"
            end
        else
            dl_info = dl_info .. "|get:" .. tostring(res and res.status or gerr)
        end
    end

    local check = io.open(dst, "rb")
    if check then
        local head = check:read(32) or ""
        local sz = check:seek("end") or 0
        check:close()
        local lower_head = head:lower()
        if sz > 1024 and not lower_head:match("^%s*<html") and not lower_head:match("^%s*<!doc") then
            return loopback, nil
        end
        if fs and fs.remove then pcall(fs.remove, dst) end
        return url, "bad_file:" .. tostring(sz) .. ":" .. dl_info
    end

    return url, "no_file:" .. dl_info
end

function GetThemeSong(arg, arg2)
    local ok, result = pcall(function()
        local id, raw_name = 0, ""
        if type(arg) == "table" then
            id = tonumber(arg.app_id or arg[1] or 0) or 0
            raw_name = tostring(arg.name or arg[2] or "")
        else
            id = tonumber(arg) or 0
            if arg2 ~= nil then
                raw_name = tostring(arg2)
            elseif id == 0 then
                raw_name = tostring(arg or "")
            end
            if id == 0 and tonumber(arg2) then
                id = tonumber(arg2) or 0
                raw_name = tostring(arg or "")
            end
        end

        local gts_hit = try_gts_plugin_cache(id, raw_name)
        if gts_hit and gts_hit.url then
            return json.encode(gts_hit)
        end

        local ost_hit = try_steam_local_ost(id, raw_name)
        if ost_hit and ost_hit.url then
            return json.encode(ost_hit)
        end

        local stripped = raw_name:gsub("[\194\174\226\132\162\194\169]", "")
        local clean_base = stripped
            :gsub("[Ss]pacer'?s%s+[Cc]hoice%s+[Ee]dition", "")
            :gsub("[Tt]he%s+[Tt]elltale%s+[Dd]efinitive%s+[Ss]eries", "")
            :gsub("[Gg]ame%s+of%s+the%s+[Yy]ear%s+[Ee]dition", "")
            :gsub("[Dd]efinitive%s+[Ee]dition", "")
            :gsub("[Uu]ltimate%s+[Ee]dition", "")
            :gsub("[Cc]omplete%s+[Ee]dition", "")
            :gsub("[Ee]nhanced%s+[Ee]dition", "")
            :gsub("[Aa]nniversary%s+[Ee]dition", "")
            :gsub("[Ss]pecial%s+[Ee]dition", "")
            :gsub("[Dd]eluxe%s+[Ee]dition", "")
            :gsub("[Gg]old%s+[Ee]dition", "")
            :gsub("[Rr]oyal%s+[Ee]dition", "")
            :gsub("[Dd]irector'?s%s+[Cc]ut", "")
            :gsub("[Rr]emastered", "")
            :gsub("[Gg][Oo][Tt][Yy]", "")
        local clean = clean_game_name(clean_base)
        if clean == "" then
            clean = clean_game_name(raw_name)
        end
        if clean == "" then
            return json.encode({ url = nil, title = nil })
        end

        local cache_key = id > 0 and id or clean
        local now = os.time()
        local cached = theme_cache[cache_key]
        if cached and (now - cached.ts) < 3600 then
            return json.encode(cached.data)
        end

        local hit = search_online_theme(clean)
        if not hit then
            local base_clean = clean:gsub("%s+%d+$", "")
            if base_clean ~= "" and base_clean ~= clean then
                hit = search_online_theme(base_clean)
            end
        end
        if not hit then
            local colon_prefix = clean_game_name(stripped:match("^([^:%-]+)"))
            if colon_prefix ~= "" and colon_prefix ~= clean and #colon_prefix >= 4 then
                hit = search_online_theme(colon_prefix)
            end
        end

        if hit and hit.url then
            logger:info("[SteamRoulette] Theme [" .. tostring(hit.source or "Unknown") .. "] " .. tostring(clean) .. " -> " .. tostring(hit.title or ""))
            local local_url, dl_err = download_to_loopback(hit.url, cache_key)
            if local_url then
                hit.url = local_url
            end
            if dl_err then
                hit.reason = dl_err
            end
            theme_cache[cache_key] = { data = hit, ts = now }
            return json.encode(hit)
        end

        local miss = { url = nil, title = nil, reason = "no_match:" .. clean }
        theme_cache[cache_key] = { data = miss, ts = now }
        return json.encode(miss)
    end)

    if not ok then
        logger:error("[SteamRoulette] GetThemeSong error: " .. tostring(result))
        return json.encode({ url = nil, title = nil, reason = "lua_err:" .. tostring(result):sub(1, 60) })
    end

    return result
end

function GetHltbMap()
    local ok, result = pcall(function()
        local base_dir = millennium.get_install_path()
        local map = {}
        local has_cache = false

        local main_cache = read_json_file(base_dir .. "/cache.json")
        if main_cache then
            has_cache = true
            for app_id, entry in pairs(main_cache) do
                if type(entry) == "table" and type(entry.data) == "table" and not entry.notFound then
                    local m = tonumber(entry.data.comp_main) or 0
                    local c = tonumber(entry.data.comp_100) or 0
                    if m > 0 or c > 0 then
                        map[tostring(app_id)] = {
                            main = m > 0 and round_tenths(m) or 0,
                            comp100 = c > 0 and round_tenths(c) or 0
                        }
                    end
                end
            end
        end

        for i = 0, 99 do
            local chunk_path = string.format("%s/cache_hltb_chunk_%02d.json", base_dir, i)
            local chunk = read_json_file(chunk_path)
            if chunk then
                has_cache = true
                for app_id, entry in pairs(chunk) do
                    local key = tostring(app_id)
                    if not map[key] and type(entry) == "table" and type(entry.data) == "table" and not entry.error then
                        local story_min = tonumber(entry.data.story) or 0
                        local comp_min = tonumber(entry.data.complete) or 0
                        local m = story_min > 0 and round_tenths(story_min / 60) or 0
                        local c = comp_min > 0 and round_tenths(comp_min / 60) or 0
                        if m > 0 or c > 0 then
                            map[key] = {
                                main = m,
                                comp100 = c
                            }
                        end
                    end
                end
            end
        end

        return json.encode({
            hasPluginCache = has_cache,
            map = map
        })
    end)

    if not ok then
        logger:error("[SteamRoulette] GetHltbMap error: " .. tostring(result))
        return json.encode({
            hasPluginCache = false,
            map = {}
        })
    end

    return result
end

local function on_frontend_loaded()
    logger:info("[SteamRoulette] Frontend loaded successfully")
end

local function on_load()
    logger:info("[SteamRoulette] Backend initialized")
    millennium.ready()
end

local function on_unload()
    logger:info("[SteamRoulette] Backend unloaded")
end

return {
    on_frontend_loaded = on_frontend_loaded,
    on_load = on_load,
    on_unload = on_unload,
    GetHltbMap = GetHltbMap,
    GetGameMeta = GetGameMeta,
    GetThemeSong = GetThemeSong
}
