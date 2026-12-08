/* 12/9 (approved): remember whether she is using a keyboard, so focus rings only show for keyboard use (nb9.css) */
addEventListener('keydown', function (e) { if (e.key === 'Tab') document.documentElement.classList.add('kbd') }, true);
addEventListener('pointerdown', function () { document.documentElement.classList.remove('kbd') }, true);
