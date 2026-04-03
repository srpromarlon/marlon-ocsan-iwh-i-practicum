const express = require('express');
const axios = require('axios');
const app = express();
const CUSTOM_OBJECT_TYPE = '2-60197381';

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;

function formatDateOfBirth(dateString) {
    const [year, month, day] = dateString.split('-');
    return `${month}/${day}/${year}`;
}

// TODO: ROUTE 1 - Create a new app.get route for the homepage to call your custom object data. Pass this data along to the front-end and create a new pug template in the views folder.

app.get('/', async (req, res) => {
    if (!PRIVATE_APP_ACCESS) {
        return res.status(500).send('Missing PRIVATE_APP_ACCESS environment variable.');
    }

    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try {
        const propertiesUrl = `https://api.hubapi.com/crm/v3/properties/${CUSTOM_OBJECT_TYPE}`;
        const propertiesResp = await axios.get(propertiesUrl, { headers });
        const customProperties = propertiesResp.data.results.filter(
            (property) => !property.hubspotDefined && !property.hidden
        );
        const propertyNames = customProperties.map((property) => property.name);
        const recordsUrl = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`;
        const recordsResp = await axios.get(recordsUrl, {
            headers,
            params: {
                limit: 100,
                properties: propertyNames.join(',')
            }
        });

        res.render('homepage', {
            title: 'Homepage | Integrating With HubSpot I Practicum',
            data: recordsResp.data.results,
            columns: customProperties
        });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).send('Unable to load custom object records.');
    }
});

// TODO: ROUTE 2 - Create a new app.get route for the form to create or update new custom object data. Send this data along in the next route.

app.get('/update-cobj', (req, res) => {
    res.render('updates', {
        title: 'Update Custom Object Form | Integrating With HubSpot I Practicum'
    });
});

// TODO: ROUTE 3 - Create a new app.post route for the custom objects form to create or update your custom object data. Once executed, redirect the user to the homepage.

app.post('/update-cobj', async (req, res) => {
    if (!PRIVATE_APP_ACCESS) {
        return res.status(500).send('Missing PRIVATE_APP_ACCESS environment variable.');
    }

    const { species, name, dateOfBirth } = req.body;

    if (!species || !name || !dateOfBirth) {
        return res.status(400).send('Species, name, and date of birth are required.');
    }

    const createRecord = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`;
    const newCustomObject = {
        properties: {
            species,
            name,
            date_of_birth: formatDateOfBirth(dateOfBirth)
        }
    };
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try {
        await axios.post(createRecord, newCustomObject, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).send('Unable to create the custom object record.');
    }
});

/** 
* * This is sample code to give you a reference for how you should structure your calls. 

* * App.get sample
app.get('/contacts', async (req, res) => {
    const contacts = 'https://api.hubspot.com/crm/v3/objects/contacts';
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(contacts, { headers });
        const data = resp.data.results;
        res.render('contacts', { title: 'Contacts | HubSpot APIs', data });      
    } catch (error) {
        console.error(error);
    }
});

* * App.post sample
app.post('/update', async (req, res) => {
    const update = {
        properties: {
            "favorite_book": req.body.newVal
        }
    }

    const email = req.query.email;
    const updateContact = `https://api.hubapi.com/crm/v3/objects/contacts/${email}?idProperty=email`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try { 
        await axios.patch(updateContact, update, { headers } );
        res.redirect('back');
    } catch(err) {
        console.error(err);
    }

});
*/


// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));
