import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";

function Profile(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const [profile, setProfile] = useState(null);

    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        phone_number: '',
        class: '',
        about_me: ''
    });

    function tokenHeader() {
        var token = localStorage.getItem('access');
        return { Authorization: 'Bearer ' + token };
    }

    function loadProfile() {
        var token = localStorage.getItem('access');
        if (!token) {
            alert('You are not logged in!');
            return;
        }

        axios.get('http://127.0.0.1:8000/profileinfo/', {
            headers: tokenHeader()
        })
            .then(function(response) {
                setProfile(response.data);

                setEditForm({
                    phone_number: response.data.phone_number || '',
                    class: response.data.class || '',
                    about_me: response.data.about_me || ''
                });
            })
            .catch(function(error) {
                console.error(error);
                alert('Failed to load profile.');
            });
    }

    useEffect(function() {
        loadProfile();
    }, []);

    function startEdit() {
        if (!profile) return;

        setEditForm({
            phone_number: profile.phone_number || '',
            class: profile.class || '',
            about_me: profile.about_me || ''
        });
        setIsEditing(true);
    }

    function cancelEdit() {
        if (!profile) return;

        setEditForm({
            phone_number: profile.phone_number || '',
            class: profile.class || '',
            about_me: profile.about_me || ''
        });
        setIsEditing(false);
    }

    function handleEditChange(e) {
        var name = e.target.name;
        var value = e.target.value;
        setEditForm({ ...editForm, [name]: value });
    }

    function saveEdit() {
        axios.patch('http://127.0.0.1:8000/profileinfo/', {
            phone_number: editForm.phone_number,
            class: editForm.class,
            about_me: editForm.about_me
        }, {
            headers: tokenHeader()
        })
            .then(function(response) {
                setProfile(response.data);

                setEditForm({
                    phone_number: response.data.phone_number || '',
                    class: response.data.class || '',
                    about_me: response.data.about_me || ''
                });
                setIsEditing(false);
                alert(t('saved'));
            })
            .catch(function(error) {
                console.error(error);
                alert(t('error'));
            });
    }

    if (!profile) {
        return <p>Loading...</p>;
    }

    return (
        <div className="left_element" style={{ width: '950px' }}>
            <button onClick={function() {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                setProfile(null);
                props.goTo('login');
            }}>
                {t('logout')}
            </button>
            <h2>{t('profile')}</h2>

            <p><strong>{t('username')}:</strong> {profile.username}</p>

            {!isEditing ? (
                <div>
                    <p><strong>{t('phone')}:</strong> {profile.phone_number}</p>
                    <p><strong>{t('class')}:</strong> {profile.class}</p>
                    <p><strong>{t('about_me')}:</strong> {profile.about_me}</p>

                </div>
            ) : (
                <div>
                    <p>
                        <strong>{t('phone')}:</strong><br />
                        <input
                            name="phone_number"
                            value={editForm.phone_number}
                            onChange={handleEditChange}
                            placeholder={t('phone')}
                        />
                    </p>

                    <p>
                        <strong>{t('class')}:</strong><br />
                        <input
                            name="class"
                            value={editForm.class}
                            onChange={handleEditChange}
                            placeholder={t('class')}
                        />
                    </p>

                    <p>
                        <strong>{t('about_me')}:</strong><br />
                        <input
                            name="about_me"
                            value={editForm.about_me}
                            onChange={handleEditChange}
                            placeholder={t('about_me')}
                        />
                    </p>

                    <div style={{ display: "flex", gap: "10px" }}>
                        <button onClick={function() { saveEdit(); }}>{t('save')}</button>
                        <button onClick={function() { cancelEdit(); }}>{t('cancel')}</button>
                    </div>
                </div>
            )}



            <div style={{ display: "flex", gap: "10px", marginTop: "10px", justifyContent:"center" }}>
                {profile.is_admin ? (
                    <button
                        onClick={function() {
                            window.open('http://127.0.0.1:8000/admin/', '_blank');

                        }}
                    >
                        {t('adminpanel')}
                    </button>
                ) : null}

                <button onClick={function() { props.goTo('schedule', { className: profile.class, isObserver: profile.is_observer }); }}>{t('schedule')}</button>
                <button onClick={function() { startEdit(); }}>{t('edit')}</button>
            </div>
        </div>
    );
}

export default Profile;

