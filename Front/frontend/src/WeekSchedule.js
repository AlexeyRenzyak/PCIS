import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";

function WeekSchedule(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const [weekOffset, setWeekOffset] = useState(0);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function toISODate(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }

    function startOfWeekMonday(baseDate) {
        var d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
        var day = d.getDay(); // 0=Sun,1=Mon..6=Sat
        var diff = (day === 0) ? 6 : (day - 1); // Monday -> 0
        d.setDate(d.getDate() - diff);
        return d;
    }

    function getWeekDates() {
        var now = new Date();
        var monday = startOfWeekMonday(now);
        monday.setDate(monday.getDate() + weekOffset * 7);

        var days = [];
        var i = 0;
        while (i < 7) {
            var x = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate());
            x.setDate(monday.getDate() + i);
            days.push(x);
            i = i + 1;
        }
        return days;
    }

    function weekLabel(weekDates) {
        return toISODate(weekDates[0]) + ' → ' + toISODate(weekDates[6]);
    }

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function loadWeek() {
        var weekDates = getWeekDates();
        var start = toISODate(weekDates[0]);
        var end = toISODate(weekDates[6]);

        setLoading(true);

        axios.get('http://127.0.0.1:8000/schedule/week/?start=' + start + '&end=' + end, {
            headers: authHeader()
        })
            .then(function(res) {
                setItems(res.data);
                setLoading(false);
            })
            .catch(function(err) {
                console.log(err);
                alert('Failed to load schedule');
                setLoading(false);
            });
    }

    useEffect(function() {
        loadWeek();
    }, [weekOffset]);

    function prevWeek() {
        setWeekOffset(weekOffset - 1);
    }

    function nextWeek() {
        setWeekOffset(weekOffset + 1);
    }

    function thisWeek() {
        setWeekOffset(0);
    }

    function timeFromEvent(item) {
        if (!item.event || !item.event.date_and_time) return '??:??';
        var s = item.event.date_and_time;
        var tIndex = s.indexOf('T');
        if (tIndex === -1) return '??:??';
        return s.substring(tIndex + 1, tIndex + 6);
    }


    function timeFromEventAdded(item) {
        if (!item.event) return '??:??';

        var start = item.event.date_and_time;
        var length = item.event.length;

        if (!start || !length) return '??:??';

        var tIndex = start.indexOf('T');
        if (tIndex === -1) return '??:??';

        var startTime = start.substring(tIndex + 1, tIndex + 6); // HH:MM

        var startParts = startTime.split(':');
        var startHour = parseInt(startParts[0], 10);
        var startMin = parseInt(startParts[1], 10);

        var lengthParts = length.split(':');
        var lenHour = parseInt(lengthParts[0], 10);
        var lenMin = parseInt(lengthParts[1], 10);

        var totalMinutes =
            (startHour * 60 + startMin) +
            (lenHour * 60 + lenMin);

        var endHour = Math.floor(totalMinutes / 60) % 24;
        var endMin = totalMinutes % 60;

        function pad2(n) {
            return String(n).padStart(2, '0');
        }

        return pad2(endHour) + ':' + pad2(endMin);
    }


    function itemsForDate(dateISO) {
        var list = items.filter(function(it) {
            return it.date === dateISO;
        });


        list.sort(function(a, b) {
            var ta = timeFromEvent(a);
            var tb = timeFromEvent(b);
            if (ta < tb) return -1;
            if (ta > tb) return 1;
            return 0;
        });

        return list;
    }

    var weekDates = getWeekDates();
    var dayNames = [t('mon'), t('tue'), t('wed'), t('thu'), t('fri'), t('sat'), t('sun')];

    return (
        <div className={'centered_element'}>
            <h2>{props.className} {t('schedule')}</h2>




            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
                {weekDates.map(function(d, idx) {
                    var iso = toISODate(d);
                    var dayItems = itemsForDate(iso);

                    return (
                        <div key={iso} style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '8px' }}>
                            <div style={{ fontWeight: 800, marginBottom: '6px' }}>

                                {dayNames[idx]} <div style={{ fontWeight: 400 }}>({iso})</div>
                            </div>

                            {dayItems.length === 0 ? (
                                <div style={{ opacity: 0.6 }}>{t('noevents')}</div>
                            ) : (
                                <ul style={{ paddingLeft: '0px', margin: 0 }}>
                                    {dayItems.map(function(it) {
                                        return (
                                            <div
                                                key={it.id}
                                                className={'centered_element'}
                                                style={{ margin: 0, cursor: 'pointer' }}
                                                onClick={function() {
                                                    props.goTo('event', it.event.id);
                                                }}
                                            >
                                                <strong>{timeFromEvent(it)}–{timeFromEventAdded(it)}</strong> {it.event && it.event.name ? it.event.name : 'Event'}
                                            </div>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    );
                })}
            </div>
            <div >
                <div>
                    <button onClick={function() { prevWeek(); }}>◀</button>
                    <button onClick={function() { thisWeek(); }}>{t('thisweek')}</button>
                    <button onClick={function() { nextWeek(); }}>▶</button>
                </div>
            </div>
            <div style={{ fontWeight: 700,  }}>{weekLabel(weekDates)}</div>
            <div style={{ display: "flex", gap: "40px", marginTop: "10px", alignItems: "center", justifyContent: "center" }}>
            <button onClick={function() { props.goTo('profile'); }}>{t('back')}</button>
                <button onClick={function() { props.goTo('eventsearch'); }}>{t('search')}</button>
                {!props.isObserver ? (
                    <button onClick={function() { props.goTo('eventedit', { mode: 'create' }); }}>
                        {t('addevent')}
                    </button>
                ) : null}

            </div>
        </div>

    );
}

export default WeekSchedule;
