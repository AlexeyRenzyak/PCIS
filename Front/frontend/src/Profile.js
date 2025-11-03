import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Profile(props) {
    const [profile, setProfile] = useState(null);

    function loadProfile() {
        var token = localStorage.getItem('access');
        if (!token) {
            alert('You are not logged in!');
            return;
        }

        axios.get('http://127.0.0.1:8000/profileinfo/', {
            headers: { Authorization: 'Bearer ' + token }
        })
            .then(function(response) {
                setProfile(response.data);
            })
            .catch(function(error) {
                console.error(error);
                alert('Failed to load profile.');
            });
    }

    useEffect(function() {
        loadProfile();
    }, []);

    if (!profile) {
        return <p>Loading...</p>;
    }

    return (
        <div class="left_element" style={{ width: '300px' }}>
            <h2>Your Profile</h2>
            <p><strong>Name:</strong> {profile.username}</p>
            <p><strong>Phone:</strong> {profile.phone_number}</p>
            <p><strong>Class:</strong> {profile.class}</p>
            <p><strong>About me:</strong> {profile.about_me}</p>
            <button onClick={function() {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                setProfile(null);
                props.goTo('login');
            }}>
                Logout
            </button>
        </div>
    );
}

export default Profile;
