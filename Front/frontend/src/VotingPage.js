import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

function VotingPage(props) {
    var tObj = useTranslation();
    var t = tObj.t;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function load() {
        if (!props.eventId) return;

        setLoading(true);

        axios.get('http://127.0.0.1:8000/event/' + props.eventId + '/voting/', {
            headers: authHeader()
        })
            .then(function(res) {
                setData(res.data);
            })
            .catch(function(err) {
                console.log(err);
                alert(t('failed_to_load_voting'));
            })
            .finally(function() {
                setLoading(false);
            });
    }

    useEffect(function() {
        load();
    }, [props.eventId]);

    function submitVote(v) {
        if (!props.eventId) return;

        axios.post('http://127.0.0.1:8000/event/' + props.eventId + '/voting/vote/', {
            vote: v
        }, {
            headers: { ...authHeader(), 'Content-Type': 'application/json' }
        })
            .then(function() {
                load();
            })
            .catch(function(err) {
                console.log(err);
                alert(t('vote_failed'));
            });
    }

    function resultText() {
        if (!data) return '';
        if (data.result === null || data.result === undefined) return t('no_result_yet');
        return data.result ? t('result_yes') : t('result_no');
    }

    if (loading && !data) {
        return <div className={'centered_element'}>{t('loading')}</div>;
    }

    if (!data) {
        return <div className={'centered_element'}>{t('loading')}</div>;
    }

    return (
        <div className={'centered_element'} style={{ width: '950px' }}>
            <h2>{t('votes')}</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ fontWeight: 800, fontSize: '22px', color:'green'}}>{t('yes')}</div>

                    <div style={{ height: '220px', overflowY: 'auto', marginTop: '10px', borderTop: '1px solid #ddd', paddingTop: '8px' }}>
                        {data.yes.length === 0 ? (
                            <div style={{ opacity: 0.6 }}>{t('no_yes_votes')}</div>
                        ) : (
                            data.yes.map(function(p) {
                                return (
                                    <div key={p.parent_id} style={{ marginBottom: '6px' }}>
                                        {p.name} - <span style={{ fontWeight: 800, color:'green' }}>{t('yes')}</span>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div style={{ marginTop: '12px', fontWeight: 700 }}>
                        {data.yes_count} {t('votes_count')}
                    </div>

                    <button style={{ marginTop: '10px', color:'paleGreen' }} onClick={function() { submitVote(true); }}>
                        {t('vote_yes')}
                    </button>
                </div>

                <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ fontWeight: 800, fontSize: '22px', color:'red' }}>{t('no')}</div>

                    <div style={{ height: '220px', overflowY: 'auto', marginTop: '10px', borderTop: '1px solid #ddd', paddingTop: '8px' }}>
                        {data.no.length === 0 ? (
                            <div style={{ opacity: 0.6 }}>{t('no_no_votes')}</div>
                        ) : (
                            data.no.map(function(p) {
                                return (
                                    <div key={p.parent_id} style={{ marginBottom: '6px' }}>
                                        {p.name} - <span style={{ fontWeight: 800, color:'red' }}>{t('no')}</span>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div style={{ marginTop: '12px', fontWeight: 700 }}>
                        {data.no_count} {t('votes_count')}
                    </div>

                    <button style={{ marginTop: '10px', color:'red' }} onClick={function() { submitVote(false); }}>
                        {t('vote_no')}
                    </button>
                </div>
            </div>

            <div style={{ marginTop: '16px' }}>
                <div style={{}}>{t('description')}</div>
                <div style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', overflowWrap: 'break-word' }}>
                    {data.description ? data.description : t('no_description')}
                </div>
            </div>

            <div style={{ marginTop: '16px', borderTop: '1px solid #ddd', paddingTop: '12px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontWeight: 800, color:'green' }}>
                        {t('yes')}: {data.yes_pct}%
                    </div>
                    <div style={{ fontWeight: 800, color:'red' }}>
                        {t('no')}: {data.no_pct}%
                    </div>
                    <div style={{ opacity: 0.8 }}>
                        {data.is_unanimous ? t('rule_unanimous') : t('rule_majority')}
                    </div>
                </div>

                <div style={{ marginTop: '10px', fontSize: '20px' }}>
                    {t('result')}: {resultText()}
                </div>

                <div style={{ marginTop: '6px', opacity: 0.8 }}>
                    {t('your_vote')}: {data.my_vote === true ? t('yes') : (data.my_vote === false ? t('no') : t('not_voted'))}
                </div>
            </div>

            <div style={{ marginTop: '18px' }}>
                <button onClick={function() { props.goTo('event', props.eventId); }}>
                    {t('back')}
                </button>
            </div>
        </div>
    );
}

export default VotingPage;
