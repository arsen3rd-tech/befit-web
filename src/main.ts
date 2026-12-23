import { initNav } from './nav';
import { initContactForm } from './contact-form';
import { initReveal } from './reveal';

initNav();
initContactForm();
initReveal();

// Loaded after the page content, so text and navigation never wait for 3D.
if (document.querySelector('[data-scene]')) {
  Promise.all([import('./three/experience'), document.fonts.load('800 64px "Manrope Variable"')])
    .then(([m]) => m.startExperience())
    .catch((error) => {
      document.documentElement.classList.remove('webgl', 'motion');
      console.error(error);
    });
}
