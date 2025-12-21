import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";



function EventEdit(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: '',
        type: '',
        description: '',
        agenda: '',
        date_and_time: '',
        length: '',
        status: ''
    });



    const [votingEnabled, setVotingEnabled] = useState(false);
    const [votingIsUnanimous, setVotingIsUnanimous] = useState(false);
    const [votingComment, setVotingComment] = useState('');

    const [fundrisingEnabled, setFundrisingEnabled] = useState(false);
    const [fundrisingGoal, setFundrisingGoal] = useState('');
    const [fundrisingComment, setFundrisingComment] = useState('');

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function setField(e) {
        var name = e.target.name;
        var value = e.target.value;
        setForm({ ...form, [name]: value });
    }

    function deleteEvent() {
        if (props.mode !== 'edit') return;

        var ok = window.confirm(t('delete_warning'));
        if (!ok) return;

        setLoading(true);

        axios.delete('http://127.0.0.1:8000/event/' + props.eventId + '/delete/', {
            headers: authHeader()
        })
            .then(function() {
                setLoading(false);
                props.goTo('schedule');
            })
            .catch(function(err) {
                console.log(err);
                alert(t('error'));
                setLoading(false);
            });
    }


    function isValidLength(s) {
        if (!s) return true;
        return /^\d{1,2}:\d{2}$/.test(s);
    }

    function isValidDateTime(s) {
        if (!s) return false;
        return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s);
    }

    function loadEventIfEditing() {
        if (props.mode !== 'edit') return;

        setLoading(true);
        axios.get('http://127.0.0.1:8000/event/' + props.eventId + '/', {
            headers: authHeader()
        })
            .then(function(res) {
                var ev = res.data.event;

                setForm({
                    name: ev.name || '',
                    type: ev.type || '',
                    description: ev.description || '',
                    agenda: ev.agenda || '',
                    date_and_time: (ev.date_and_time ? ev.date_and_time.substring(0, 16) : ''),
                    length: (ev.length ? ev.length.substring(0, 5) : ''),
                    status: ev.status || ''
                });

                setVotingEnabled(!!ev.voting_id);
                setFundrisingEnabled(!!ev.fundrising_id);
                setVotingIsUnanimous(!!ev.voting_is_unanimous);
                setVotingComment(ev.voting_comment ? ev.voting_comment : '');

                setFundrisingGoal(ev.fundrising_goal !== null && ev.fundrising_goal !== undefined ? String(ev.fundrising_goal) : '');
                setFundrisingComment(ev.fundrising_comment ? ev.fundrising_comment : '');


                setLoading(false);
            })
            .catch(function(err) {
                console.log(err);
                alert(t('error'));
                setLoading(false);
            });
    }

    useEffect(function() {
        loadEventIfEditing();
    }, [props.mode, props.eventId]);

    function save() {
        if (!form.name || !form.type || !form.status) {
            alert(t('errornts'));
            return;
        }

        if (!isValidDateTime(form.date_and_time)) {
            alert(t('errordt'));
            return;
        }

        if (!isValidLength(form.length)) {
            alert(t('errorl'));
            return;
        }

        var payload = {
            name: form.name,
            type: form.type,
            description: form.description,
            agenda: form.agenda,
            date_and_time: form.date_and_time,
            length: form.length,
            status: form.status,

            voting_enabled: votingEnabled,
            voting_is_unanimous: votingIsUnanimous,
            voting_comment: votingComment,

            fundrising_enabled: fundrisingEnabled,
            fundrising_goal: fundrisingGoal,
            fundrising_comment: fundrisingComment
        };

        setLoading(true);

        if (props.mode === 'create') {
            axios.post('http://127.0.0.1:8000/event/', payload, {
                headers: { ...authHeader(), 'Content-Type': 'application/json' }
            })
                .then(function(res) {
                    setLoading(false);
                    props.goTo('event', res.data.id);
                })
                .catch(function(err) {
                    console.log(err);
                    alert(t('error'));
                    setLoading(false);
                });
        } else {
            axios.patch('http://127.0.0.1:8000/event/' + props.eventId + '/edit/', payload, {
                headers: { ...authHeader(), 'Content-Type': 'application/json' }
            })
                .then(function() {
                    setLoading(false);
                    props.goTo('event', props.eventId);
                })
                .catch(function(err) {
                    console.log(err);
                    alert(t('error'));
                    setLoading(false);
                });
        }
    }

    return (
        <div className={'centered_element'} style={{ width: '950px' }}>
            {props.mode === 'edit' ? (
                <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
                    <button  onClick={function() { deleteEvent(); }}  style={{ marginLeft:'auto', width:'50px', height:'50px', backgroundColor:'red', color:'black', fontSize:'30px'}}>🗑</button></div>
            ) : null}
            <h1>{props.mode === 'create' ? t('eventaddition') : t('eventediting')}</h1>

            {loading ? <div>Loading...</div> : null}

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '30px' }}>
                <div style={{ width: '520px' }}>
                    <div>{t('ename')}</div>
                    <input name="name" value={form.name} onChange={setField} />

                    <div>{t('etype')}</div>
                    <input name="type" value={form.type} onChange={setField} />

                    <div>{t('edescription')}</div>
                    <input name="description" value={form.description} onChange={setField} />

                    <div>{t('eagenda')}</div>
                    <input name="agenda" value={form.agenda} onChange={setField} />

                    <div>{t('edatetime')}</div>
                    <input name="date_and_time" value={form.date_and_time} onChange={setField} placeholder="2025-11-13T12:00" />

                    <div>{t('length')}</div>
                    <input name="length" value={form.length} onChange={setField} placeholder="01:00" />

                    <div>{t('estatus')}</div>
                    <input name="status" value={form.status} onChange={setField} />
                </div>


                <div style={{ width: '320px', marginRight: '30px' }}>
                    <div style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '8px', marginBottom: '12px' }}>
                        <div style={{ fontWeight: 800 }}>{t('voting')}</div>

                        <label>
                            <input type="checkbox"disabled={props.mode === "edit"}  checked={votingEnabled} onChange={function(e) { setVotingEnabled(e.target.checked); }} />
                            {t('enabled')}
                        </label>

                        {votingEnabled ? (
                            <div style={{ marginTop: '8px' }}>
                                <label>
                                    <input type="checkbox" checked={votingIsUnanimous} onChange={function(e) { setVotingIsUnanimous(e.target.checked); }} />
                                    {t('unanimous')}
                                </label>

                                <div>{t('comment')}</div>
                                <input value={votingComment} onChange={function(e) { setVotingComment(e.target.value); }} />
                            </div>
                        ) : null}
                    </div>

                    <div style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '8px' }}>
                        <div style={{ fontWeight: 800 }}>{t('fundraising')}</div>

                        <label>
                            <input type="checkbox" disabled={props.mode === "edit"}  checked={fundrisingEnabled} onChange={function(e) { setFundrisingEnabled(e.target.checked); }} />
                            {t('enabled')}
                        </label>

                        {fundrisingEnabled ? (
                            <div style={{ marginTop: '8px' }}>
                                <div>{t('goal')}</div>
                                <input value={fundrisingGoal} onChange={function(e) { setFundrisingGoal(e.target.value); }} />

                                <div>{t('comment')}</div>
                                <input value={fundrisingComment} onChange={function(e) { setFundrisingComment(e.target.value); }} />
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '22px' }}>
                <button onClick={function() { props.goTo(props.mode === 'create' ? 'schedule' : 'event', props.eventId); }}>
                    {t('cancel')}
                </button>

                {props.mode !== 'create' ? (
                    <button onClick={function() { props.goTo('participantsedit', props.eventId); }}>
                        {t('addparticipants')}
                    </button>
                ) : (
                    <button disabled style={{ opacity: 0.5 }}>
                        {t('addparticipants')}
                    </button>
                )}

                <button onClick={function() { save(); }}>
                    {t('accept')}
                </button>
            </div>
        </div>
    );
}

export default EventEdit;
