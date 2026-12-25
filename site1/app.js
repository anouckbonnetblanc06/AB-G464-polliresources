// BEHAVIOUR: Lab 3 solution (TA copy). Parts 6 to 8 done.

// PART 7: preferCanvas draws every circle on one canvas instead of one web page
// element per pipe. That is the difference between 20 seconds and half a second.
const map = L.map('map', { keyboard: true, preferCanvas: true }).setView([45.51489, -73.64342], 11);
const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const LIMIT = Infinity;   // PART 6: all of them

// PART 8: one colour per flow type.
const resourceTypes = { //Ichanged this
  'jardin communautaire': { symbol: '🌳', label: window.t("resourceCommunityGarden") },
  'graine': { symbol: '🌼', label: window.t("resourceSeed") },
  'graine et outil': { symbol: '🔧', label: window.t("resourceSeedAndTool") },
  other: { symbol: '🌱', label: window.t("resourceOther") }
};
//I changed this: hexagons fillage with honey
function colourFor(pct) {
  if (pct >= 75) return '#ffc61a';
  if (pct >= 50) return '#ffd34d';
  if (pct >= 25) return '#ffdf80f9';
  if (pct > 0)   return '#fff2cc';
  return '#fef0d9';
}


// Two files at once: Promise.all waits until both have loaded, then gives us both.
Promise.all([
  fetch('../data/ruelle_grid.geojson').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status + ' loading sewer_grid.geojson'); return r.json(); }),
  fetch('../data/in_very_good_state_ruelles.geojson').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status + ' loading combined_sewers.geojson'); return r.json(); })
]).then(function (files) {
  const grid = files[0];
  const pipes = files[1];

  // LAYER 1: the squares, styled by a value.
  const gridLayer = L.geoJSON(grid, {
    style: function (feature) {
      return {
        color: '#666666', weight: 0.5, fillOpacity: 10,bubblingMouseEvents: true,
        keyboard: true,
        fillColor: colourFor(feature.properties.very_good_state_pct)          // PART 4a: colour each square by its share of combined pipes
      };
    },
    onEachFeature: function (feature, layer) {
      const p = feature.properties;
      layer.bindPopup('<strong>' + p.very_good_state_pct + '% green streets</strong><br>' +
        p.in_very_good_state + ' of ' + p.original_state + '  green streets in this hexagon');
    }
  });//i removed the .addTo(map) so that the layers is switched off when opening the website

  // LAYER 2: the combined pipes as small dots. Not added to the map yet:
  // the reader switches it on (Part 4c).
  const pipeLayer = L.geoJSON(pipes, {
    pointToLayer: function (feature, latlng) {
      return L.circleMarker(latlng, { bubblingMouseEvents: true,
        keyboard: true,radius: 2, weight: 0, fillOpacity: 0.8, fillColor: '#1F2D5A' });
    },
    onEachFeature: function (feature, layer) {
      const p = feature.properties;
      layer.bindPopup('<strong>Green Streets</strong><br>Surface Condition: ' + (p.original_condition_surface || 'not recorded') + '<br>Length: ' + p.length_m + ' m');
    }
  }); //i removed the .addTo(map) so that the layers is switched off when opening the website

  // PART 4b: the legend. Select the lines below and press Ctrl+/ to switch them on.
  const streetLegend = document.getElementById('street-legend');
  const title = document.createElement('strong');
  title.textContent = 'Green streets in a very good state';
  streetLegend.append(title);

  title.textContent = window.t("streetLegendTitle");
  // Translate the title
  const rows = [
    [75, window.t("pct75")],
    [50, window.t("pct50")],
    [25, window.t("pct25")],
    [1, window.t("under25")],
    [0, window.t("none")]
  ];

  rows.forEach(function ([threshold, label]) {
    const row = document.createElement('div');
    const swatch = document.createElement('i');
    swatch.style.backgroundColor = colourFor(threshold);
    row.append(swatch, document.createTextNode(label));
    streetLegend.append(row);
  });

  // PART 4c: the layer switcher. Write one line here (the handout has it).
  L.control.layers(
    { [window.t("controlLayerTitle")]: streets },
    { [window.t("controlLayerGC")]: gridLayer, [window.t("controlLayerGS")]: pipeLayer },
    { collapsed: true } //closed the map control
  ).addTo(map);


  document.getElementById('street-status').textContent =
    grid.features.length + ' hexagons of 500m sides, ' + pipes.features.length + ' green streets';
}).catch(function (err) {
  document.getElementById('street-status').textContent =
    'Could not load the data. Run the notebook first, open the page with Live Server, and look at the console (F12).';
  console.error(err);
});

//Ends here
//I changed this
function setupArrondissementSearch(features) {
  // Find the search box, suggestion list, status message, and results area in the HTML.
  const input = document.getElementById('arrondissement-search');
  const options = document.getElementById('arrondissement-options');
  const status = document.getElementById('arrondissement-status');
  const results = document.getElementById('arrondissement-results');
  let featuresAwaitingMapClick = [];

  // When the user clicks on the map, find the three closest matching locations and show them in the results area.
  map.on('click', function (event) { 
    if (featuresAwaitingMapClick.length === 0) return;

    const nearest = featuresAwaitingMapClick //define the nearest variable 
      .map(function (feature) {
        const coordinates = feature.geometry.coordinates; // Get the coordinates of the feature
        const location = L.latLng(coordinates[1], coordinates[0]); // Create a Leaflet LatLng object from the coordinates

        return {
          feature: feature,
          distance: map.distance(event.latlng, location) // calculate the distance from the clicked point to that feature
        };
      })
      .sort(function (a, b) {
        return a.distance - b.distance; //a.distance -b.distance sorts the features in ascending order of distance from the clicked point 
      })
      .slice(0, 3); // Keep only the three closest features

    results.replaceChildren(); //Clear any results

    const list = document.createElement('ul'); // Create a new unordered list to hold the results

    nearest.forEach(function (item) {
      const properties = item.feature.properties;
      const entry = document.createElement('li');
      const name = properties.name || 'Unnamed site';
      const resource = properties.resources || 'Not specified';
      const coordinates = item.feature.geometry.coordinates;

      const nameButton = document.createElement('button');
      nameButton.type = 'button';
      nameButton.textContent = name;

      nameButton.addEventListener('click', function () {
        const latlng = [coordinates[1],coordinates[0]];

        map.setView(latlng, 18);

        status.textContent =
          'Zoomed to ' + name + '. Click the marker to open its popup.';

        const popupReminder = L.tooltip({
          permanent: true,
          direction: 'top',
          opacity: 1
        })
          .setLatLng(latlng)
          .setContent('Click this marker to open the popup');

        popupReminder.addTo(map);

      // Remove the reminder after 5 seconds.
        setTimeout(function () {
          map.removeLayer(popupReminder);
        }, 5000);
      });

      


      entry.appendChild(nameButton);
      entry.appendChild(
        document.createTextNode(
          ' — ' + resource + ' (' + Math.round(item.distance) + ' m)'
        )
      );

      list.appendChild(entry);
    });

    results.appendChild(list); // Add the unordered list to the results area 
    status.textContent =
      'Showing the ' + nearest.length + ' closest location(s) to your map click.';
    
  });

  // Trim extra spaces and ignore upper/lowercase differences when comparing text.
  function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('fr')
    .replace(/[\s-]+/g, ' ');
  }

  // Get the arrondissement value from each record, remove blanks and duplicates,
  // then sort the names alphabetically for the suggestion list.
  const arrondissements = [...new Map(
    features
      .map(function (feature) {
        return String(feature.properties.arrondissement || '').trim();
      })
      .filter(Boolean)
      .map(function (name) {
        return [normalize(name), name];
      })
  )].map(function (entry) {
    return entry[1];
  }).sort(function (a, b) {
    return a.localeCompare(b, 'fr');
  });
  //this allows the user to select an arrondissemnt from a dropdown list
  options.replaceChildren(
    ...arrondissements.map(function (name) {
      const option = document.createElement('option');
      option.value = name;
      return option;
    })
  );
  fetch('../data/mtlDistrictpolygons.geojson')
  .then(function (response) {
    if (!response.ok) {
      throw new Error('Could not load arrondissement boundaries');
    }
    return response.json();
  })
  // Highlight the selected arrondissemnt on the map when the user types in or selects a name 
  .then(function (districtData) {
    let selectedDistrictLayer = null;

    input.addEventListener('input', function () {
  // Remove the previous borough highlight.
      if (selectedDistrictLayer) {
        map.removeLayer(selectedDistrictLayer);
        selectedDistrictLayer = null;
      }

      const query = normalize(input.value);
      if (!query) return;

      const district = districtData.features.find(function (feature) {
        return normalize(feature.properties.NOM) === query;
      });

      if (!district) return;

      selectedDistrictLayer = L.geoJSON(district, {
        interactive: false,
        style: {
          color: '#efb811',
          weight: 4,
          opacity: 1,
          fillColor: '#dce060',
          fillOpacity: 0.18
        }
      }).addTo(map);


      const bounds = selectedDistrictLayer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [10, 10], maxZoom: 50 });
      }
    });
  });
  
  

    
      
      
  

  // Run this code whenever the user types in or selects a search value.
  input.addEventListener('input', function () { 
     featuresAwaitingMapClick = [];
     results.replaceChildren(); //clear the results when the user types in or selects a search value

    const query = normalize(input.value);

    // Clear results from the previous search.
    results.replaceChildren();

    // If the search box is empty, prompt the user to enter a name.
    if (!query) {
      status.textContent = 'Type or select an arrondissement to see its locations.';
      return;
    }

    // Check whether the typed text matches a full arrondissement name.
    // Matching ignores capitalization and extra spaces.
// Find every arrondissement whose name contains what the user typed.
const matchingArrondissements = arrondissements.filter(function (name) { // I changed this
  return normalize(name).includes(query);
});

// Show guidance if nothing matches the typed text.
if (matchingArrondissements.length === 0) {
  status.textContent = 'No matching arrondissement. Try a name from the suggestions.';
  return;
}

// Get records belonging to any matching arrondissement.
const matchingKeys = new Set(
  matchingArrondissements.map(normalize)
);

const matches = features.filter(function (feature) {
  return matchingKeys.has(normalize(feature.properties.arrondissement));
});

    // Show a message and stop if there are no matching records.
    if (matches.length === 0) {
      status.textContent = 'No locations found for ' + input.value + '.';
      return;
    }

    // prompt the user to click on the map to see the three closest locations.
    featuresAwaitingMapClick = matches;
    status.textContent =
      'Click somewhere on the map to see the three closest locations in ' +
      input.value + '.';
    return;
  
  });
}

fetch('../data/polisources.geojson') //must be replaced
  .then(function (response) {
    if (!response.ok) { throw new Error('HTTP ' + response.status + ' loading polisourcesUD.geojson'); }
    return response.json();
  })
  .then(function (data) {
    setupArrondissementSearch(data.features);
    const shown = { type: 'FeatureCollection', features: data.features.slice(0, LIMIT) };

    L.geoJSON(shown, {
      // define symbols used for the legend.
      pointToLayer: function (feature, latlng) { // I changed this
        const type = (feature.properties.resources || '').trim().toLowerCase(); //some of the resources are not spelled exactly the same
        const marker = resourceTypes[type] || resourceTypes.other;

        return L.marker(latlng, {
          keyboard:true,
          title: marker.label+'at' + (feature.properties.name || 'location'),
          icon: L.divIcon({
            className: 'resource-marker',
            html: '<span role="img" aria-label="' + marker.label + '">' +
              marker.symbol + '</span>',
            iconSize: [34, 34],
            iconAnchor: [17, 17],
            popupAnchor: [0, -17]
          })
        });
      },

      // PART 8: a popup built from the properties the notebook wrote.
      onEachFeature: function (feature, layer) { // I changed this
        const p = feature.properties;
        const internet = p['site.internet'];
        const name = p.name || 'Unnamed site';
        let title = name;
        if (typeof internet === 'string') {
          try {
            const url = new URL(internet);
            if (url.protocol === 'http:' || url.protocol === 'https:') {
              title = '<a href="' + url.href + '" target="_blank" rel="noopener noreferrer">' + name + '</a>';
            }
          } catch {
            // Keep the site name when internet isn't a valid URL.
          }
        }
        //if we want to add current temperatures as well on the popup , like what we do with map.on below
        //first we define what is to be added in the popup
        const popupContent = '<strong>' + title  + '</strong><br>' +
          'Address: ' + (p.adresse || 'not recorded') + '<br>' +
          'Resources: ' + (p.resources || 'not recorded') + '<br>' +
          'Availability: ' + (p.dispo || 'not recorded') + '<br>'
        layer.bindPopup(popupContent); // parameters define in popupContent will appear on popup
        layer.on('click', function (event) {
          const params = new URLSearchParams({
            latitude: event.latlng.lat,
            longitude: event.latlng.lng,
            current: 'temperature_2m,relativehumidity_2m' // Add relative humidity to the parameters
        });
          layer.setPopupContent(popupContent + '<br>Loading current temperature and humidity...');//add a loading message to the popup
          fetch('https://api.open-meteo.com/v1/forecast?' + params) //get the temperatures from this link
          //retrieve datas or prints an error if the datas were not found as with map.on
            .then(function (response) { 
              if (!response.ok) throw new Error('HTTP ' + response.status);
              return response.json();
            })
            .then(function (data) {
              layer.setPopupContent(popupContent + '<br><strong>Current temperature:</strong> ' +
                data.current.temperature_2m + ' °C' +
                '<br><strong>Current humidity:</strong> ' +
                data.current.relativehumidity_2m + ' %');
            })
            .catch(function (error) {
              layer.setPopupContent(popupContent + '<br>Could not load current weather data.');
              console.error(error);
            });
        });
      },
    }).addTo(map);

    // Resource-type legend 
    const resourceLegend = document.getElementById('resource-legend');

    Object.values(resourceTypes).forEach(function (item) {
      const row = document.createElement('div');
      const symbol = document.createElement('span');
      symbol.className = 'resource-symbol';
      symbol.textContent = item.symbol;
      row.append(symbol, document.createTextNode(item.label));
      resourceLegend.append(row);
    });
    

    document.getElementById('status').textContent =
      shown.features.length + ' of ' + data.features.length + ' grainotheques shown';
  }).catch(function (err) {
    document.getElementById('status').textContent =
      'Could not load polisourcesUD.geojson. Open the console (F12) for details.';
    console.error(err); 
  });

// When the user click on the map, it fetches the current temperature from the Open-Meteo API and displays it in a popup.

//Here define the parameters and assign them the values of the parameters at the point where the user clicked
map.on('click', function (event) {  
  const params = new URLSearchParams({
    latitude: event.latlng.lat,
    longitude: event.latlng.lng,
    current: 'temperature_2m,relativehumidity_2m' // Add relative humidity to the parameters
  });
// Create a popup at the clicked location with a loading message
  const popup = L.popup()
    .setLatLng(event.latlng)
    .setContent('Loading current temperature and humidity...')
    .openOn(map);
// Fetch the current temperature from the Open-Meteo API by adding the defined parameters to the url
  fetch('https://api.open-meteo.com/v1/forecast?' + params)
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status); // Check if the response is OK, if not throw an error
      return response.json();
    })
    .then(function (data) { //if the data were found, it will add these datas to the popup 
      popup.setContent(
        '<strong>Current temperature:</strong> ' +
        data.current.temperature_2m + ' °C' +
        '<br><strong>Current humidity:</strong> ' +
        data.current.relativehumidity_2m + ' %'
      );
    })
    .catch(function (error) { //if the data were not found, it will add this message to the popup and log the error in the console
      popup.setContent('Could not load the current temperature and humidity.');
      console.error(error);
    });
});
//let's do the same with humidity 