import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";

function ParticipantsEdit(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const [query, setQuery] = useState('');
    const [found, setFound] = useState([]);
    const [selectedParentId, setSelectedParentId] = useState(null);
    const [role, setRole] = useState('');

    const [participants, setParticipants] = useState([]);

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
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
                alert(t('error'));
            });
    }

    useEffect(function() {
        loadParticipants();
    }, [props.eventId]);

    function search() {
        if (!query.trim()) {
            setFound([]);
            return;
        }

        axios.get('http://127.0.0.1:8000/parents/search/?q=' + encodeURIComponent(query), {
            headers: authHeader()
        })
            .then(function(res) {
                setFound(res.data.parents || []);
            })
            .catch(function(err) {
                console.log(err);
                alert(t('error'));
            });
    }

    function addRole() {
        if (!selectedParentId) {
            alert(t('selectparent'));
            return;
        }
        if (!role.trim()) {
            alert(t('selectrole'));
            return;
        }

        axios.post('http://127.0.0.1:8000/event/' + props.eventId + '/participants/set-role/', {
            parent_id: selectedParentId,
            role: role
        }, {
            headers: { ...authHeader(), 'Content-Type': 'application/json' }
        })
            .then(function() {
                setRole('');
                setSelectedParentId(null);
                loadParticipants();
            })
            .catch(function(err) {
                console.log(err);
                alert(t('error'));
            });
    }

    function removeRole(parentId) {
        axios.post('http://127.0.0.1:8000/event/' + props.eventId + '/participants/remove-role/', {
            parent_id: parentId
        }, {
            headers: { ...authHeader(), 'Content-Type': 'application/json' }
        })
            .then(function() {
                loadParticipants();
            })
            .catch(function(err) {
                console.log(err);
                alert(t('error'));
            });
    }

    return (
        <div className={'centered_element'} style={{ width: '900px' }}>
            <h2>{t('addparticipants')}</h2>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '30px' }}>
                <div style={{ width: '420px' }}>
                    <div>{t('addparticipant')}</div>

                    <div>{t('username')}</div>
                    <input value={query} onChange={function(e) { setQuery(e.target.value); }} />
                    <button onClick={function() { search(); }}>{t('search')}</button>

                    <div style={{ marginTop: '10px' }}>
                        {found.map(function(p) {
                            return (
                                <div
                                    key={p.id}
                                    style={{
                                        border: '1px solid #ccc',
                                        padding: '6px',
                                        borderRadius: '6px',
                                        marginBottom: '6px',
                                        cursor: 'pointer',
                                        background: (selectedParentId === p.id ? '#eee' : 'transparent')
                                    }}
                                    onClick={function() { setSelectedParentId(p.id); }}
                                >
                                    {p.name}
                                </div>
                            );
                        })}
                    </div>

                    <div>{t('role')}</div>
                    <input value={role} onChange={function(e) { setRole(e.target.value); }} />

                    <button style={{ marginTop: '10px' }} onClick={function() { addRole(); }}>
                        {t('addperson')}
                    </button>
                </div>

                <div style={{ width: '420px' }}>
                    <div>{t('pcp')}</div>

                    <div style={{ marginTop: '10px' }}>
                        {participants.map(function(p, idx) {
                            return (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <div style={{ fontSize: '18px' }}>
                                        {p.name} {p.class ? (' ' + p.class) : ''} - {p.role}
                                    </div>
                                    <button style={{width:'50px', height:'50px', backgroundColor:'red', color:'black', fontSize:'30px'}} onClick={function() { removeRole(p.parent_id); }}>🗑</button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '30px' }}>
                <button onClick={function() { props.goTo('eventedit', { mode: 'edit', eventId: props.eventId }); }}>
                    {t('back')}
                </button>
            </div>
        </div>
    );
}

export default ParticipantsEdit;
