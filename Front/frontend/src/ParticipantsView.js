import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";

function ParticipantsView(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const [participants, setParticipants] = useState([]);
    const [yourRole, setYourRole] = useState('');


    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function loadYourRole() {
        axios.get('http://127.0.0.1:8000/event/' + props.eventId + '/', {
            headers: authHeader()
        })
            .then(function(res) {
                var part = res.data.participation;
                if (part && part.role) {
                    setYourRole(part.role);
                } else {
                    setYourRole('');
                }
            })
            .catch(function(err) {
                console.log(err);
                setYourRole('');
            });
    }


    function loadParticipants() {
        axios.get('http://127.0.0.1:8000/event/' + props.eventId + '/participants/', {
            headers: authHeader()
        })
            .then(function(res) {
                setParticipants(res.data.participants || []);
            })
            .catch(function(err) {
                console.log(err);
                alert('Failed to load participants');
            });
    }

    useEffect(function() {
        loadYourRole();
        loadParticipants();
    }, [props.eventId]);

    return (
        <div className="left_element" style={{ width: '700px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '30px' }}>
                <div style={{ flex: 1 }}>
                    <div>{t('erole')}</div>
                    <div style={{ fontSize: '20px' }}>{yourRole && yourRole ? yourRole: t('enp')}</div>
                </div>

                <div style={{ flex: 1 }}>
                    <div>{t('pcp')}</div>
                    <div style={{ marginTop: '10px' }}>
                        {participants.map(function(p, idx) {
                            var cls = p.class ? (' ' + p.class) : '';
                            return (
                                <div key={idx} style={{ fontSize: '18px', marginBottom: '6px' }}>
                                    {p.name}{cls} - {p.role}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '40px' }}>
                <button onClick={function() { props.goTo('event', props.eventId); }}>{t('back')}</button>
            </div>
        </div>
    );
}

export default ParticipantsView;
