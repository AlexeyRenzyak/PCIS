import React from 'react';
import i18n from 'i18next';

function LanguageSwitch() {
    function setLang(lang) {
        i18n.changeLanguage(lang);
        localStorage.setItem('lang', lang);
    }

    return (
        <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={function() { setLang('en'); }}><img width={20} src={'https://upload.wikimedia.org/wikipedia/commons/7/77/Flag_of_the_United_States_and_United_Kingdom.png'}/></button>
            <button onClick={function() { setLang('ru'); }}><img width={20} src={'https://upload.wikimedia.org/wikipedia/en/thumb/f/f3/Flag_of_Russia.svg/1200px-Flag_of_Russia.svg.png'}/></button>
        </div>
    );
}

export default LanguageSwitch;