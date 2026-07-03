const firebaseConfig = {
    apiKey: "AIzaSyCqgscJ8YOTBhHInvLdbdVVrTc6p_ZWOuU",
    authDomain: "variedades-ob.firebaseapp.com",
    projectId: "variedades-ob",
    storageBucket: "variedades-ob.firebasestorage.app",
    messagingSenderId: "338357619547",
    appId: "1:338357619547:web:d1239512f77ae8c643687e"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const IMGBB_API_KEY = "6101c1a20c7761c5465edc3516bdd49f";
const WHATSAPP_NUMBER = "573103805016";
let WHATSAPP_EMPRESA = "573103805016";
let DATOS_PAGO = {
    nequiNumero: "573103805016", nequiTitular: "Variedades OB",
    daviplataNumero: "", daviplataTitular: "",
    banco1: "Bancolombia", cuenta1: "000-000000-00", tipoCuenta1: "Ahorros", titular1: "Variedades OB",
    banco2: "", cuenta2: "", tipoCuenta2: "Ahorros", titular2: ""
};
async function cargarConfiguraciones() {
    try { const d = await db.collection('settings').doc('company').get(); if (d.exists && d.data().whatsapp) WHATSAPP_EMPRESA = d.data().whatsapp; } catch(e) {}
    try {
        const d = await db.collection('settings').doc('pagos').get();
        if (d.exists) {
            const dt = d.data();
            DATOS_PAGO.nequiNumero = dt.nequiNumero || DATOS_PAGO.nequiNumero;
            DATOS_PAGO.nequiTitular = dt.nequiTitular || DATOS_PAGO.nequiTitular;
            DATOS_PAGO.daviplataNumero = dt.daviplataNumero || '';
            DATOS_PAGO.daviplataTitular = dt.daviplataTitular || '';
            DATOS_PAGO.banco1 = dt.banco1 || DATOS_PAGO.banco1;
            DATOS_PAGO.cuenta1 = dt.cuenta1 || DATOS_PAGO.cuenta1;
            DATOS_PAGO.tipoCuenta1 = dt.tipoCuenta1 || DATOS_PAGO.tipoCuenta1;
            DATOS_PAGO.titular1 = dt.titular1 || DATOS_PAGO.titular1;
            DATOS_PAGO.banco2 = dt.banco2 || '';
            DATOS_PAGO.cuenta2 = dt.cuenta2 || '';
            DATOS_PAGO.tipoCuenta2 = dt.tipoCuenta2 || 'Ahorros';
            DATOS_PAGO.titular2 = dt.titular2 || '';
        }
    } catch(e) {}
}
cargarConfiguraciones();