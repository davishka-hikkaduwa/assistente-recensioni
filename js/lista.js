import { caricaTutte } from './dati.js';
import {
	badgeCanale,
	badgeVoto,
	formattaMedia,
	NOMI_CANALI,
	escapeHtml,
} from './ui.js';
import { calcolaMedia, contaInAttesa, mediaCanale } from './statistiche.js';

// ===== Stato della pagina =====

let recensioni = [];

// ===== Visualizzazione nella tabella =====

function mostraRecensioni(lista) {
	const tbody = document.querySelector('#review-table-body');

	const righe = lista.map(
		(r) => `
		<tr>
			<td>${escapeHtml(r.data)}</td>
			<td>${badgeCanale(r.canale)}</td>
			<td class="codice">${escapeHtml(r.codicePrenotazione)}</td>
			<td>${escapeHtml(r.struttura)}</td>
			<td>${escapeHtml(r.ospite)}</td>
			<td>${badgeVoto(r)}</td>
			<td class="testo">${escapeHtml(r.testo)}</td>
			<td>${
				r.haRisposta
					? '<i data-lucide="circle-check" class="icona-ok"></i>'
					: `<i data-lucide="clock" class="icona-attesa"></i>
					   <a href="recensione.html?id=${encodeURIComponent(r.id)}">Rispondi</a>`
			}</td>
		</tr>`
	);

	tbody.innerHTML = righe.join('');
	lucide.createIcons();
}

// ===== Statistiche =====

function mostraStatistiche(lista) {
	const canale = document.querySelector('#filtro-canale').value;
	const soloUrgenti = document.querySelector('#filtro-urgenti').checked;
	const soloSenzaRisposta = document.querySelector(
		'#filtro-senza-risposta'
	).checked;

	// Valori dei riquadri
	document.querySelector('#stat-media').textContent = formattaMedia(
		calcolaMedia(lista),
		10
	);
	document.querySelector('#stat-attesa').textContent = contaInAttesa(lista);
	document.querySelector('#stat-airbnb').textContent = formattaMedia(
		mediaCanale(lista, 'airbnb'),
		5
	);
	document.querySelector('#stat-booking').textContent = formattaMedia(
		mediaCanale(lista, 'booking'),
		10
	);

	// Riquadri visibili in base al canale
	document.querySelector('#card-media').hidden = canale !== 'tutti';
	document.querySelector('#card-airbnb').hidden =
		canale !== 'tutti' && canale !== 'airbnb';
	document.querySelector('#card-booking').hidden =
		canale !== 'tutti' && canale !== 'booking';

	// Didascalia dei filtri
	const parti = [];

	if (canale !== 'tutti') parti.push(NOMI_CANALI[canale]);
	if (soloUrgenti) parti.push('solo urgenti');
	if (soloSenzaRisposta) parti.push('solo senza risposta');

	const didascalia = document.querySelector('#stat-filtri');
	didascalia.textContent = `Statistiche su: ${parti.join(' · ')}`;
	didascalia.hidden = parti.length === 0;
}

// ===== Filtri =====

function aggiornaTabella() {
	const soloUrgenti = document.querySelector('#filtro-urgenti').checked;
	const soloSenzaRisposta = document.querySelector(
		'#filtro-senza-risposta'
	).checked;
	const canaleSelezionato = document.querySelector('#filtro-canale').value;

	let daMostrare = recensioni;

	if (soloUrgenti) {
		daMostrare = daMostrare.filter((r) => r.voto <= 4);
	}

	if (soloSenzaRisposta) {
		daMostrare = daMostrare.filter((r) => !r.haRisposta);
	}

	if (canaleSelezionato !== 'tutti') {
		daMostrare = daMostrare.filter((r) => r.canale === canaleSelezionato);
	}

	mostraRecensioni(daMostrare);
	mostraStatistiche(daMostrare);
}

// ===== Avvio =====

async function avvia() {
	const boxErrore = document.querySelector('#errore');

	try {
		recensioni = await caricaTutte();
		boxErrore.hidden = true;
		aggiornaTabella();
	} catch (errore) {
		boxErrore.textContent = `Sincronizzazione non riuscita: ${errore.message}`;
		boxErrore.hidden = false;
	}
}

document.querySelector('#sync-btn').addEventListener('click', avvia);
document
	.querySelector('#filtro-urgenti')
	.addEventListener('change', aggiornaTabella);
document
	.querySelector('#filtro-senza-risposta')
	.addEventListener('change', aggiornaTabella);
document
	.querySelector('#filtro-canale')
	.addEventListener('change', aggiornaTabella);

lucide.createIcons();
avvia();
