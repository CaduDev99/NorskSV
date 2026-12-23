(function() {
    'use strict';
    const CONFIG_KEY = 'nrskConfig';
    const CACHE_KEY = 'nrskWeatherCache';
    const CACHE_TTL = 30 * 60 * 1000;
    const $ = function(id) { return document.getElementById(id); };

    function config() {
        try {
            const value = JSON.parse(localStorage.getItem(CONFIG_KEY));
            return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
        } catch (e) { return {}; }
    }
    function guardarLocalizacao(location) {
        const c = config(); c.weatherLocation = location;
        localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
        carregarPrevisao(true);
    }
    function formatarData(date) {
        return new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace('.', '');
    }
    function condicao(code) {
        if (code === 0) return 'Céu limpo';
        if (code === 1) return 'Predomínio de sol';
        if (code === 2) return 'Sol entre nuvens';
        if (code === 3) return 'Nublado';
        if (code === 45 || code === 48) return 'Neblina';
        if ([51, 53, 55, 56, 57].includes(code)) return 'Garoa';
        if ([61, 63, 65, 66, 67].includes(code)) return 'Chuva';
        if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Neve';
        if ([80, 81, 82].includes(code)) return 'Pancadas de chuva';
        if ([95, 96, 99].includes(code)) return 'Tempestade';
        return 'Condição variável';
    }
    function iconeClima(code) {
        const sol = '<circle cx="25" cy="23" r="10" fill="#f2c85b"/><g stroke="#f2c85b" stroke-width="2.5" stroke-linecap="round"><path d="M25 5v4M25 37v4M7 23h4M39 23h4M12 10l3 3M35 33l3 3M38 10l-3 3"/></g>';
        const nuvem = '<path d="M17 43h25a10 10 0 0 0 0-20 14 14 0 0 0-27-2 11 11 0 0 0 2 22Z" fill="#b9c9d0" stroke="#e0e8e9" stroke-width="2" stroke-linejoin="round"/>';
        let complemento = '';
        if (code === 0 || code === 1) complemento = sol;
        else if (code === 2) complemento = sol + nuvem;
        else complemento = nuvem;
        if ([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code)) {
            complemento += '<g stroke="#75c7e8" stroke-width="3" stroke-linecap="round"><path d="m20 48-3 6M30 48l-3 6M40 48l-3 6"/></g>';
        }
        if ([95,96,99].includes(code)) complemento += '<path d="m34 42-7 11h6l-2 8 10-13h-6l3-6Z" fill="#f2c85b" stroke="#f2c85b" stroke-linejoin="round"/>';
        if ([71,73,75,77,85,86].includes(code)) complemento += '<g fill="#d9eef7"><circle cx="19" cy="52" r="2"/><circle cx="30" cy="56" r="2"/><circle cx="41" cy="52" r="2"/></g>';
        return '<svg viewBox="0 0 64 64" focusable="false" xmlns="http://www.w3.org/2000/svg">' + complemento + '</svg>';
    }
    function numero(value, digits) {
        if (value === null || value === undefined || value === '') return '—';
        const n = Number(value);
        return isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0 }) : '—';
    }
    function exibirStatus(message, isError) {
        const status = $('weatherStatus');
        status.textContent = message || '';
        status.hidden = !message;
        status.classList.toggle('erro', !!isError);
    }
    function exibirPrevisao(data, location, cached) {
        const current = data.current || {}, daily = data.daily || {};
        $('weatherEmpty').hidden = true;
        $('weatherContent').hidden = false;
        $('weatherRefresh').hidden = false;
        $('weatherLocationName').textContent = location.name || 'Minha localização';
        $('weatherTemperature').textContent = numero(current.temperature_2m);
        $('weatherCondition').textContent = condicao(Number(current.weather_code));
        $('weatherFeelsLike').textContent = 'Sensação térmica ' + numero(current.apparent_temperature) + '°';
        $('weatherHumidity').textContent = numero(current.relative_humidity_2m) + '%';
        $('weatherRainChance').textContent = numero((daily.precipitation_probability_max || [])[0]) + '%';
        $('weatherRainAmount').textContent = numero((daily.precipitation_sum || [])[0], 1) + ' mm';
        $('weatherCurrentIcon').innerHTML = iconeClima(Number(current.weather_code));
        const forecast = $('weatherForecast'); forecast.textContent = '';
        (daily.time || []).forEach(function(date, i) {
            const card = document.createElement('article'); card.className = 'weather-day-card';
            const day = document.createElement('span'); day.className = 'weather-day-name'; day.textContent = i === 0 ? 'Hoje' : formatarData(date);
            const icon = document.createElement('span'); icon.className = 'weather-icon'; icon.setAttribute('aria-hidden', 'true'); icon.innerHTML = iconeClima(Number((daily.weather_code || [])[i]));
            const description = document.createElement('span'); description.className = 'weather-day-condition'; description.textContent = condicao(Number((daily.weather_code || [])[i]));
            const temps = document.createElement('strong'); temps.className = 'weather-day-temps';
            temps.textContent = numero((daily.temperature_2m_max || [])[i]) + '° / ' + numero((daily.temperature_2m_min || [])[i]) + '°';
            const rain = document.createElement('span'); rain.className = 'weather-day-rain';
            rain.textContent = '☔ ' + numero((daily.precipitation_probability_max || [])[i]) + '% · ' + numero((daily.precipitation_sum || [])[i], 1) + ' mm';
            card.append(day, icon, description, temps, rain); forecast.appendChild(card);
        });
        const hora = current.time ? new Date(current.time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
        $('weatherUpdated').textContent = (cached ? 'Última atualização guardada' : 'Atualizado') + (hora ? ' às ' + hora : '');
    }
    async function carregarPrevisao(force) {
        const location = config().weatherLocation;
        if (!location || !isFinite(Number(location.latitude)) || !isFinite(Number(location.longitude))) return;
        const cacheKey = Number(location.latitude).toFixed(3) + ',' + Number(location.longitude).toFixed(3);
        let cache = null;
        try { cache = JSON.parse(localStorage.getItem(CACHE_KEY)); } catch (e) {}
        if (cache && cache.key === cacheKey && cache.data) {
            exibirPrevisao(cache.data, location, Date.now() - cache.savedAt > CACHE_TTL);
            if (!force && Date.now() - cache.savedAt < CACHE_TTL) return;
        }
        exibirStatus(cache ? 'Atualizando a previsão…' : 'Carregando a previsão…', false);
        const params = new URLSearchParams({
            latitude: String(location.latitude), longitude: String(location.longitude),
            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code',
            daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum',
            forecast_days: '15', timezone: 'auto'
        });
        try {
            const response = await fetch('https://api.open-meteo.com/v1/forecast?' + params.toString());
            if (!response.ok) throw new Error('Não foi possível consultar a previsão.');
            const data = await response.json();
            if (!data.current || !data.daily || !data.daily.time) throw new Error('A previsão veio incompleta.');
            const next = { key: cacheKey, savedAt: Date.now(), data: data };
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch (e) {}
            exibirPrevisao(data, location, false); exibirStatus('', false);
        } catch (e) {
            if (cache && cache.key === cacheKey) {
                exibirPrevisao(cache.data, location, true);
                exibirStatus('Sem conexão agora. Exibindo a última previsão salva.', true);
            } else exibirStatus('Não foi possível carregar a previsão. Confira sua conexão e tente novamente.', true);
        }
    }
    function adicionarConfigClima() {
        const panel = $('nrsk-cfg'); if (!panel || $('nrsk-weather-settings')) return;
        const section = document.createElement('section'); section.id = 'nrsk-weather-settings'; section.className = 'nrsk-weather-settings';
        const title = document.createElement('strong'); title.textContent = 'Previsão do tempo';
        const hint = document.createElement('p'); hint.textContent = 'Escolha sua cidade ou permita usar a localização do aparelho.';
        const form = document.createElement('form'); form.className = 'nrsk-weather-search';
        const input = document.createElement('input'); input.type = 'search'; input.placeholder = 'Cidade, estado ou CEP'; input.setAttribute('aria-label', 'Buscar cidade para a previsão');
        const search = document.createElement('button'); search.type = 'submit'; search.textContent = 'Buscar cidade';
        form.append(input, search);
        const results = document.createElement('select'); results.setAttribute('aria-label', 'Resultados da busca de cidades'); results.hidden = true;
        const save = document.createElement('button'); save.type = 'button'; save.textContent = 'Usar cidade selecionada'; save.hidden = true;
        const geo = document.createElement('button'); geo.type = 'button'; geo.className = 'nrsk-weather-geo'; geo.textContent = '⌖ Usar minha localização';
        const status = document.createElement('p'); status.className = 'nrsk-weather-config-status'; status.setAttribute('role', 'status');
        section.append(title, hint, form, results, save, geo, status);
        const close = panel.lastElementChild;
        if (close) panel.insertBefore(section, close); else panel.appendChild(section);
        let locations = [];
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const query = input.value.trim(); if (!query) { status.textContent = 'Digite o nome de uma cidade.'; return; }
            status.textContent = 'Buscando cidades…'; results.hidden = true; save.hidden = true;
            try {
                const params = new URLSearchParams({ name: query, count: '8', language: 'pt', format: 'json' });
                const response = await fetch('https://geocoding-api.open-meteo.com/v1/search?' + params.toString());
                if (!response.ok) throw new Error('Busca indisponível.');
                const data = await response.json(); locations = data.results || [];
                if (!locations.length) { status.textContent = 'Não encontrei essa cidade. Tente incluir o estado.'; return; }
                results.textContent = '';
                locations.forEach(function(item, i) {
                    const option = document.createElement('option'); option.value = String(i);
                    option.textContent = [item.name, item.admin1, item.country].filter(Boolean).join(' · '); results.appendChild(option);
                });
                results.hidden = false; save.hidden = false; status.textContent = 'Selecione o local correto e salve.';
            } catch (err) { status.textContent = 'Não consegui buscar a cidade. Confira sua conexão.'; }
        });
        save.addEventListener('click', function() {
            const place = locations[Number(results.value)]; if (!place) return;
            guardarLocalizacao({ name: [place.name, place.admin1, place.country].filter(Boolean).join(', '), latitude: place.latitude, longitude: place.longitude, timezone: place.timezone || 'auto', source: 'city' });
            status.textContent = 'Cidade salva. A previsão foi atualizada.';
        });
        geo.addEventListener('click', function() {
            if (!window.isSecureContext) {
                status.textContent = 'O navegador bloqueia a localização em páginas sem HTTPS. Use o app instalado, HTTPS ou escolha sua cidade acima.';
                return;
            }
            if (!navigator.geolocation) {
                status.textContent = 'Este aparelho não disponibiliza localização. Escolha a cidade acima.';
                return;
            }
            status.textContent = 'Aguardando permissão de localização…';
            navigator.geolocation.getCurrentPosition(function(position) {
                guardarLocalizacao({ name: 'Minha localização', latitude: position.coords.latitude, longitude: position.coords.longitude, timezone: 'auto', source: 'device' });
                status.textContent = 'Localização salva. A previsão foi atualizada.';
            }, function(err) {
                if (err && err.code === 1) {
                    status.textContent = 'Permissão de localização negada. Ative a permissão nas configurações do app/navegador ou escolha a cidade acima.';
                } else if (err && err.code === 2) {
                    status.textContent = 'Localização indisponível no momento. Confira se o GPS/Localização do aparelho está ligado ou escolha a cidade acima.';
                } else if (err && err.code === 3) {
                    status.textContent = 'Demorou demais para obter a localização. Tente novamente ou escolha a cidade acima.';
                } else {
                    status.textContent = 'Não consegui acessar a localização. Você pode escolher sua cidade acima.';
                }
            }, { enableHighAccuracy: false, timeout: 20000, maximumAge: 15 * 60 * 1000 });
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        adicionarConfigClima();
        const open = $('weatherOpenSettings');
        if (open) open.addEventListener('click', function() {
            const button = $('btnConfigHome') || $('nrsk-cfg-btn'); if (button) button.click();
        });
        const refresh = $('weatherRefresh'); if (refresh) refresh.addEventListener('click', function() { carregarPrevisao(true); });
        const forecastToggle = $('weatherForecastToggle'), forecastPanel = $('weatherForecastPanel');
        if (forecastToggle && forecastPanel) forecastToggle.addEventListener('click', function() {
            const open = this.getAttribute('aria-expanded') !== 'true';
            this.setAttribute('aria-expanded', String(open));
            forecastPanel.classList.toggle('open', open);
            forecastPanel.toggleAttribute('inert', !open);
            forecastPanel.setAttribute('aria-hidden', String(!open));
        });
        if (forecastPanel) { forecastPanel.setAttribute('inert', ''); forecastPanel.setAttribute('aria-hidden', 'true'); }
        carregarPrevisao(false);
    });
})();
