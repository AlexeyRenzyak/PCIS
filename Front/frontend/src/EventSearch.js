import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

function EventSearch(props) {
    var tObj = useTranslation();
    var t = tObj.t;

    const [items, setItems] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function loadAll() {
        setLoading(true);

        axios.get('http://127.0.0.1:8000/schedule/week/', {
            headers: authHeader()
        })
            .then(function(res) {
                setItems(res.data || []);
                setLoading(false);
            })
            .catch(function(err) {
                console.log(err);
                alert('Failed to load events');
                setLoading(false);
            });
    }

    useEffect(function() {
        loadAll();
    }, []);

    function timeFromEvent(item) {
        if (!item.event || !item.event.date_and_time) return '??:??';
        var s = item.event.date_and_time;
        var tIndex = s.indexOf('T');
        if (tIndex === -1) return '??:??';
        return s.substring(tIndex + 1, tIndex + 6);
    }

    function dateFromEvent(item) {
        if (item.date) return item.date;

        if (item.event && item.event.date_and_time) {
            var s = item.event.date_and_time;
            var tIndex = s.indexOf('T');
            if (tIndex !== -1) return s.substring(0, tIndex);
        }
        return '????-??-??';
    }

    function timeFromEventAdded(item) {
        if (!item.event) return '??:??';

        var start = item.event.date_and_time;
        var length = item.event.length;

        if (!start || !length) return '??:??';

        var tIndex = start.indexOf('T');
        if (tIndex === -1) return '??:??';

        var startTime = start.substring(tIndex + 1, tIndex + 6);

        var startParts = startTime.split(':');
        var startHour = parseInt(startParts[0], 10);
        var startMin = parseInt(startParts[1], 10);

        var lengthParts = length.split(':');
        var lenHour = parseInt(lengthParts[0], 10);
        var lenMin = parseInt(lengthParts[1], 10);

        var totalMinutes = (startHour * 60 + startMin) + (lenHour * 60 + lenMin);
        var endHour = Math.floor(totalMinutes / 60) % 24;
        var endMin = totalMinutes % 60;

        function pad2(n) {
            return String(n).padStart(2, '0');
        }

        return pad2(endHour) + ':' + pad2(endMin);
    }

    function matches(item, q) {
        if (!q) return true;
        q = q.toLowerCase();

        var name = (item.event && item.event.name) ? item.event.name.toLowerCase() : '';
        var type = (item.event && item.event.type) ? item.event.type.toLowerCase() : '';
        var desc = (item.event && item.event.description) ? item.event.description.toLowerCase() : '';
        var agenda = (item.event && item.event.agenda) ? item.event.agenda.toLowerCase() : '';

        return (
            name.indexOf(q) !== -1 ||
            type.indexOf(q) !== -1 ||
            desc.indexOf(q) !== -1 ||
            agenda.indexOf(q) !== -1
        );
    }

    var filtered = items.filter(function(it) { return matches(it, query); });

    return (
        <div className={'centered_element'} style={{ width: '950px' }}>
            <h2>{props.className} {t('events')}</h2>

            <input
                value={query}
                placeholder={t('search')}
                onChange={function(e) { setQuery(e.target.value); }}
                style={{ width: '100%', marginBottom: '12px' }}
            />

            {loading ? <div>{t('loading')}</div> : null}

            {filtered.length === 0 ? (
                <div style={{ opacity: 0.7 }}>{t('noevents')}</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {filtered.map(function(it) {
                        return (
                            <div
                                key={it.id}
                                style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '10px', cursor: 'pointer' }}
                                onClick={function() { props.goTo('event', it.event.id); }}
                            >
                                <div style={{ fontWeight: 800 }}>
                                    {dateFromEvent(it)} {timeFromEvent(it)}–{timeFromEventAdded(it)}
                                </div>
                                <div>
                                    {it.event && it.event.name ? it.event.name : 'Event'}
                                </div>
                                <div style={{ opacity: 0.7 }}>
                                    {it.event && it.event.type ? it.event.type : ''}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div style={{ display: "flex", gap: "10px", marginTop: "16px", alignItems: "center" }}>
                <button onClick={function() { props.goTo('schedule'); }}>{t('back')}</button>
            </div>
        </div>
    );
}

export default EventSearch;
