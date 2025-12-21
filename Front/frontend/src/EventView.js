import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";

function EventView(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const [data, setData] = useState(null);

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function loadEvent() {
        if(!props.eventId){
            return;
        }
        axios.get('http://127.0.0.1:8000/event/' + props.eventId + '/', {
            headers: authHeader()
        })
            .then(function(res) {
                setData(res.data);
            })
            .catch(function(err) {
                console.log(err);
                alert('Failed to load event');
            });
    }

    useEffect(function() {
        loadEvent();
    }, [props.eventId]);

    function formatDateTime(dt) {
        if (!dt) return '';
        return dt.replace('T', ' ').substring(0, 16);
    }

    function formatLength(length) {
        if (!length) return '';
        return length.substring(0, 5);
    }

    if (!data) return <p></p>;

    var ev = data.event;
    var part = data.participation;

    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '30px' }}>
            <div className="left_element" style={{ width: '950px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                        <div>{t('ename')}</div>
                        <div style={{ fontSize: '22px', wordBreak:'break-word' }}>{ev.name}</div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div>{t('eproposer')}</div>
                        <div style={{ fontSize: '22px', wordBreak:'break-word' }}>{ev.organizer_name}</div>
                    </div>
                </div>

                <div style={{ marginTop: '12px' }}>
                    <div>{t('etype')}</div>
                    <div style={{ fontSize: '20px', wordBreak:'break-word' }}>{ev.type}</div>
                </div>

                <div style={{ marginTop: '12px' }}>
                    <div>{t('edescription')}</div>
                    <div style={{ fontSize: '18px', wordBreak:'break-word'}}>{ev.description}</div>
                </div>

                <div style={{ marginTop: '12px' }}>
                    <div>{t('eagenda')}</div>
                    <div style={{ fontSize: '18px', wordBreak:'break-word' }}>{ev.agenda}</div>
                </div>

                <div style={{ marginTop: '12px', wordBreak:'break-word' }}>
                    <div>{t('edatetime')}</div>
                    <div style={{ fontSize: '18px', wordBreak:'break-word' }}>
                        {formatDateTime(ev.date_and_time)}, {formatLength(ev.length)}
                    </div>
                </div>

                <div style={{ marginTop: '12px', wordBreak:'break-word' }}>
                    <div>{t('estatus')}</div>
                    <div style={{ fontSize: '18px', wordBreak:'break-word' }}>{ev.status}</div>
                </div>

                <div style={{ marginTop: '12px', wordBreak:'break-word' }}>
                    <div>{t('erole')}</div>
                    <div style={{ fontSize: '18px', wordBreak:'break-word' }}>
                        {part && part.role ? part.role : t('enp')}
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px'}}>
                    <button onClick={function() { props.goTo('schedule'); }}>{t('back')}</button>
                    <button onClick={function() { props.goTo('participants', props.eventId); }}>
                        {t('eparticipants')}
                    </button>
                    <div style={{ width: '220px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <button
                            disabled={!ev.voting_id}
                            style={{ opacity: ev.voting_id ? 1 : 0.5 }}
                            onClick={function() {
                                if (ev.voting_id) {
                                    props.goTo('voting', ev.id);
                                }
                            }}
                        >
                            {t('evoting')}
                        </button>



                        <button
                            disabled={!ev.fundrising_id}
                            style={{ opacity: ev.fundrising_id ? 1 : 0.5 }}
                            onClick={function() {
                                if (ev.fundrising_id) {
                                    props.goTo('fundrising', ev.id);
                                }
                            }}
                        >
                            {t('fundraising')}
                        </button>


                        <button
                            disabled={!data.is_creator}
                            style={{ opacity: data.is_creator ? 1 : 0.5 }}
                            onClick={function() {
                                if (data.is_creator) props.goTo('eventedit', { mode: 'edit', eventId: props.eventId });
                            }}
                        >{t('eedit')}</button>
                    </div>
                </div>
            </div>


        </div>
    );
}

export default EventView;
