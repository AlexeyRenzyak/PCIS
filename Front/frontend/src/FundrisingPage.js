import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

function FundrisingPage(props) {
    var tObj = useTranslation();
    var t = tObj.t;

    const [data, setData] = useState(null);
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    function authHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function load() {
        if (!props.eventId) return;

        setLoading(true);
        axios.get('http://127.0.0.1:8000/event/' + props.eventId + '/fundrising/', {
            headers: authHeader()
        })
            .then(function(res) {
                setData(res.data);
            })
            .catch(function(err) {
                console.log(err);
                alert(t('failed_to_load_fundrising'));
            })
            .finally(function() {
                setLoading(false);
            });
    }

    useEffect(function() {
        load();
    }, [props.eventId]);

    function participate() {
        if (!props.eventId) return;

        var n = parseInt(amount, 10);
        if (!n || n <= 0) {
            alert(t('invalid_amount'));
            return;
        }

        axios.post('http://127.0.0.1:8000/event/' + props.eventId + '/fundrising/participate/', {
            amount_kzt: n
        }, {
            headers: { ...authHeader(), 'Content-Type': 'application/json' }
        })
            .then(function() {
                setAmount('');
                load();
            })
            .catch(function(err) {
                console.log(err);
                alert(t('participate_failed'));
            });
    }

    if (!props.eventId) {
        return (
            <div className={'centered_element'}>
                <div>{t('no_event_selected')}</div>
                <button onClick={function() { props.goTo('schedule'); }}>{t('back')}</button>
            </div>
        );
    }

    if (!data) {
        return <div className={'centered_element'}>{t('loading')}</div>;
    }

    return (
        <div className={'centered_element'} style={{ width: '900px' }}>
            <h2>{t('fundrising')}</h2>


                <div style={{ display: 'flex', justifyContent: 'center', gap: '100px' }}>
                    <div style={{ width: '420px' }}>
                        <div style={{ }}>{t('description')}</div>
                        <div style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', overflowWrap: 'break-word' }}>
                            {data.description ? data.description : t('no_description')}
                        </div>

                        <div style={{ marginTop: '30px', fontSize: '18px' }}>
                            {data.completion}/{data.goal} {t('kzt')} {t('raised')}
                        </div>

                        <div style={{ marginTop: '10px', opacity: 0.8 }}>
                            {t('your_total')}: {data.my_amount} {t('kzt')}
                        </div>

                        <div style={{ marginTop: '30px' }}>
                            <div style={{ }}>{t('enter_amount_kzt')}</div>
                            <input value={amount} onChange={function(e) { setAmount(e.target.value); }} />
                        </div>

                        <button style={{ marginTop: '14px' }} onClick={function() { participate(); }}>
                            {t('participate')}
                        </button>
                    </div>

                    <div style={{ width: '320px' }}>
                        <div style={{ }}>{t('biggest_backers')}</div>

                        <div style={{ marginTop: '10px', height: '260px', overflowY: 'auto' }}>
                            {data.backers.length === 0 ? (
                                <div style={{ opacity: 0.6 }}>{t('no_backers')}</div>
                            ) : (
                                data.backers.map(function(b) {
                                    return (
                                        <div key={b.parent_id} style={{ marginBottom: '12px', fontSize: '18px' }}>
                                            {b.name} - {b.amount} {t('kzt')}
                                        </div>
                                    );
                                })
                            )}
                        </div>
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

export default FundrisingPage;
