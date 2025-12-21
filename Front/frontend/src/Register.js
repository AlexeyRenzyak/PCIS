import React, {useRef, useState} from 'react';
import axios from 'axios';
import {useTranslation} from "react-i18next";

function Register(props) {
    var tObj = useTranslation();
    var t = tObj.t;
    const passwordConfirmRef = useRef(null);
    const [formData, setFormData] = useState({
        parent_name: '',
        password: '',
        phone_number: '',
        about_me: '',
        class_field: ''
    });

    function handleChange(event) {
        var name = event.target.name;
        var value = event.target.value;
        setFormData({ ...formData, [name]: value });
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (formData.parent_name.length === 0) {
            alert(t('nw'));
            return;
        }
        if (formData.phone_number.length === 0) {
            alert(t('nw'));
            return;
        }
        if (formData.about_me.length === 0) {
            alert(t('nw'));
            return;
        }
        if (formData.class_field.length === 0) {
            alert(t('nw'));
            return;
        }
        if (formData.password.length < 8) {
            alert(t('pw'));
            return;
        }
        if (formData.password !== passwordConfirmRef.current.value) {
            alert(t('ppw'));
            return;
        }
        axios.post('http://127.0.0.1:8000/register/', formData, {
            headers: { 'Content-Type': 'application/json' },
        })
            .then(function(response) {
                props.goTo('login');
            })
            .catch(function(error) {
                console.error(error);
                alert('Registration failed!');
            });
    }

    return (
        <form class="centered_element" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', width: '800px' }}>
            <h1>{t('pcisregistration')}</h1>
            <input name="parent_name" placeholder={t('username')} onChange={handleChange} />
            <input name="password" type="password" placeholder={t('password')} onChange={handleChange} />
            <input name="passwordconfirm" ref={passwordConfirmRef} type="password" placeholder={t('passwordc')} />
            <input name="phone_number" placeholder={t('phone')} onChange={handleChange} />
            <input name="about_me" placeholder={t('about_me')} onChange={handleChange} />
            <input name="class_field" placeholder={t('class')} onChange={handleChange} />
            <div style={{ display: 'flex', justifyContent: 'center', gap: '30px'}}>
                <button type="submit">{t('register')}</button>
            <button onClick={function(){ props.goTo('login'); }}>{t('registered')}</button>
            </div>
        </form>
    );
}

export default Register;
