'use strict';

import type { Map, LeafletMouseEvent, LatLng, LatLngExpression } from 'leaflet';
declare const L: any;

interface Workout {
  coords: LatLngExpression;
  distance: number;
  duration: number;
  description: string;
  type?: string;
  cadence?: number;
  speed?: number;
  pace?: number;
  elevation?: number;
}

class Workout implements Workout {
  date = new Date();
  id = new Date().getTime();

  constructor(coords: LatLngExpression, distance: number, duration: number) {
    this.coords = coords; // [lat, lng]
    this.distance = distance; // in km
    this.duration = duration; // in min
  }

  _setDescription() {
    // prettier-ignore
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    this.description = `${this.type[0]?.toUpperCase()}${this.type.slice(
      1
    )} on ${months[this.date.getMonth()]} ${this.date.getDate()}`;
  }
}

class Running extends Workout {
  type = 'running';

  constructor(
    coords: number[],
    distance: number,
    duration: number,
    cadence: number
  ) {
    super(coords, distance, duration);
    this.cadence = cadence;
    this.calcPace();
    this._setDescription();
  }

  calcPace() {
    this.pace = this.duration / this.distance;
    return this.pace;
  }
}

class Cycling extends Workout {
  type = 'cycling';
  constructor(
    coords: number[],
    distance: number,
    duration: number,
    elevation: number
  ) {
    super(coords, distance, duration);
    this.elevation = elevation;
    this.calcSpeed();
    this._setDescription();
  }

  calcSpeed() {
    this.speed = this.distance / (this.duration / 60);
    return this.speed;
  }
}

/////////////////////////////
const form = document.querySelector('.form') as HTMLFormElement;
const containerWorkouts = document.querySelector(
  '.workouts'
) as HTMLUListElement;
const inputType = document.querySelector(
  '.form__input--type'
) as HTMLInputElement;
const inputDistance = document.querySelector(
  '.form__input--distance'
) as HTMLInputElement;
const inputDuration = document.querySelector(
  '.form__input--duration'
) as HTMLInputElement;
const inputCadence = document.querySelector(
  '.form__input--cadence'
) as HTMLInputElement;
const inputElevation = document.querySelector(
  '.form__input--elevation'
) as HTMLInputElement;
const btnDelete = document.querySelector('.btn-delete') as HTMLButtonElement;
const btnRecuse = document.querySelector('.btn-recuse') as HTMLButtonElement;
const btnRequestReset = document.querySelector(
  '.reset-workouts'
) as HTMLButtonElement;
const overlay = document.querySelector('.overlay') as HTMLDivElement;
const popupDelete = document.querySelector('.popup') as HTMLDivElement;

class App {
  #map!: Map;
  #mapZoomLevel: number = 15;
  #mapEvent!: LeafletMouseEvent;
  #workouts: Workout[] = [];

  constructor() {
    // Get user's position
    this._getPosition();

    // Get data from local storage
    this._getLocalStorage();

    // Attach event handlers
    form.addEventListener('submit', this._newWorkout.bind(this));
    inputType.addEventListener('change', this._toggleElevationField);
    containerWorkouts.addEventListener('click', this._moveToPopup.bind(this));
    btnDelete.addEventListener('click', this.reset);
    btnRecuse.addEventListener('click', this._recuseDelete);
    btnRequestReset.addEventListener('click', this._showPopupToReset);
  }

  _firstLetterCapitalize(word: string) {
    return `${word[0].toUpperCase()}${word.slice(1)}`;
  }

  _getPosition() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        this._loadMap.bind(this),
        function () {
          alert('Could not get your position');
        }
      );
    }
  }

  _loadMap(position: GeolocationPosition) {
    const { latitude } = position.coords;
    const { longitude } = position.coords;
    const coords: [number, number] = [latitude, longitude];

    this.#map = L.map('map').setView(coords, this.#mapZoomLevel);

    L.tileLayer(
      'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }
    ).addTo(this.#map);

    // Handling clicks on map
    this.#map.on('click', this._showForm.bind(this));

    this.#workouts.forEach(workout => {
      this._renderWorkoutMarker(workout);
    });
  }

  _showForm(mapE: LeafletMouseEvent) {
    this.#mapEvent = mapE;
    form.classList.remove('hidden');
    inputDistance.focus();
  }

  _hideForm() {
    inputDistance.value =
      inputDuration.value =
      inputCadence.value =
      inputElevation.value =
        '';

    form.style.display = 'none';
    form.classList.add('hidden');
    setTimeout(() => (form.style.display = 'grid'), 1000);
  }

  _toggleElevationField() {
    inputElevation.closest('.form__row')?.classList.toggle('form__row--hidden');
    inputCadence.closest('.form__row')?.classList.toggle('form__row--hidden');
  }

  _newWorkout(e: SubmitEvent) {
    const validInputs = (...inputs: number[]) =>
      inputs.every(inp => Number.isFinite(inp));
    const allPositive = (...inputs: number[]) => inputs.every(inp => inp > 0);

    e.preventDefault();

    // Get data from form
    const type = inputType.value;
    const distance = +inputDistance.value;
    const duration = +inputDuration.value;
    const { lat, lng } = this.#mapEvent.latlng;
    let workout: Running | Cycling;

    // If workout running, create running object
    if (type === 'running') {
      const cadence = +inputCadence.value;
      // Check if data is valid
      if (
        !validInputs(distance, duration, cadence) ||
        !allPositive(distance, duration, cadence)
      )
        return alert('Inputs have to be positive numbers!');

      workout = new Running([lat, lng], distance, duration, cadence);
    }

    // If workout cycling, create cycling object
    if (type === 'cycling') {
      const elevation = +inputElevation.value;

      if (
        !validInputs(distance, duration, elevation) ||
        !allPositive(distance, duration)
      )
        return alert('Inputs have to be positive numbers!');

      workout = new Cycling([lat, lng], distance, duration, elevation);
    }

    // Add new object to workout array
    this.#workouts.push(workout);

    // Render workout on map as marker
    this._renderWorkoutMarker(workout);

    // Render workout on list
    this._renderWorkout(workout);

    // Hide form + Clear input fields
    this._hideForm();

    // Set localstorage to all workouts
    this._setLocalStorage();

    if (this.#workouts.length > 0) {
      btnRequestReset.classList.remove('hidden');
    }
  }

  _renderWorkoutMarker(workout: Workout) {
    L.marker([workout.coords[0], workout.coords[1]])
      .addTo(this.#map)
      .bindPopup(
        L.popup({
          maxWidth: 250,
          minWidth: 100,
          autoClose: false,
          closeOnClick: false,
          className: `${workout.type}-popup`,
        })
      )
      .setPopupContent(
        `${workout.type === 'running' ? '🏃‍♂️' : '🚴‍♀️'} ${workout.description}`
      )
      .openPopup();
  }

  _renderWorkout(workout: Workout) {
    let html = `
      <li class="workout workout--${workout.type}" data-id="${workout.id}">
        <h2 class="workout__title">${workout.description}</h2>
        <div class="workout__details">
          <span class="workout__icon">${
            workout.type === 'running' ? '🏃‍♂️' : '🚴‍♀️'
          }</span>
          <span class="workout__value">${workout.distance}</span>
          <span class="workout__unit">km</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">⏱</span>
          <span class="workout__value">${workout.duration}</span>
          <span class="workout__unit">min</span>
        </div>
    `;

    if (workout.type === 'running')
      html += `
        <div class="workout__details">
          <span class="workout__icon">⚡️</span>
          <span class="workout__value">${workout.pace?.toFixed(1)}</span>
          <span class="workout__unit">min/km</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">🦶🏼</span>
          <span class="workout__value">${workout.cadence}</span>
          <span class="workout__unit">spm</span>
        </div>
      </li>
    `;

    if (workout.type === 'cycling')
      html += `
        <div class="workout__details">
          <span class="workout__icon">⚡️</span>
          <span class="workout__value">${workout.speed}</span>
          <span class="workout__unit">km/h</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">⛰️</span>
          <span class="workout__value">${workout.elevation}</span>
          <span class="workout__unit">m</span>
        </div>
      </li>
      `;

    form.insertAdjacentHTML('afterend', html);
  }

  _moveToPopup(e: Event) {
    const workoutEl = e.target!.closest('.workout');

    if (!workoutEl) return;

    const workout = this.#workouts.find(
      work => work.id === Number(workoutEl.dataset.id)
    );

    this.#map.setView(workout?.coords, this.#mapZoomLevel, {
      animate: true,
      pan: { duration: 1 },
    });
  }

  _setLocalStorage() {
    localStorage.setItem('workouts', JSON.stringify(this.#workouts));
  }

  _getLocalStorage() {
    const data = JSON.parse(localStorage.getItem('workouts'));

    if (!data) return;

    this.#workouts = data;

    this.#workouts.forEach(workout => {
      this._renderWorkout(workout);
    });
  }

  _recuseDelete() {
    overlay.classList.add('hidden');
    popupDelete.classList.add('hidden');
  }

  _showPopupToReset() {
    popupDelete.classList.remove('hidden');
    overlay.classList.remove('hidden');
  }

  reset() {
    localStorage.removeItem('workouts');
    location.reload();
  }
}

const app = new App();
