const express = require('express');
const app = express();
const port = 3000;

const TARGET_NUMBER = 19272000; // embedded backend number to compare against

app.use(express.json());

app.get('/', (req, res) => {
	// Serve minimal HTML page with one input and client-side JS
	res.send(`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Number Compare</title>
<style>
	body { transition: background-color 0.25s ease; font-family: Arial, sans-serif; padding: 2rem; }
	form { margin-bottom: 1rem; }
	input[type="number"] { padding: 0.5rem; width: 8rem; }
	button { padding: 0.5rem 1rem; }
	#msg { margin-top: 1rem; font-weight: bold; }
</style>
</head>
<body>
	<h1>Guess the Number</h1>
	<form id="guessForm">
		<label>
			Enter an integer:
			<input id="num" name="num" type="number" required />
		</label>
		<button type="submit">Submit</button>
	</form>
	<div id="msg">Submit a number to see the result.</div>

	<script>
		// Submit via fetch to backend and set background color based on response
		document.getElementById('guessForm').addEventListener('submit', async function (e) {
			e.preventDefault();
			const input = document.getElementById('num');
			const raw = input.value;
			const val = parseInt(raw, 10);
			if (!Number.isFinite(val)) {
				document.getElementById('msg').textContent = 'Please enter a valid integer.';
				return;
			}
			try {
				const resp = await fetch('/check', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ guess: val })
				});
				if (!resp.ok) {
					const txt = await resp.text();
					document.getElementById('msg').textContent = 'Error: ' + txt;
					return;
				}
				const data = await resp.json();
				document.body.style.backgroundColor = data.color;
				document.getElementById('msg').textContent = data.message;
			} catch (err) {
				document.getElementById('msg').textContent = 'Request failed.';
			}
		});
	</script>
</body>
</html>`);
});

app.post('/check', (req, res) => {
	const guess = req.body && req.body.guess;
	if (typeof guess !== 'number' || !Number.isFinite(guess) || !Number.isInteger(guess)) {
		return res.status(400).send('Invalid input: expected an integer in JSON body like { "guess": 10 }');
	}

	// thresholds are now 60% and 85% of the submitted guess
	const sixtyPercent = guess * 0.6;
	const eightyFivePercent = guess * 0.85;

	let color = 'yellow';
	// Non-revealing messages describing the secret target relative to the submitted number
	let message = `The secret target is between 60% and 85% of your number.`;

	if (TARGET_NUMBER < sixtyPercent) {
		color = 'red';
		message = `The secret target is less than 60% of your number.`;
	} else if (TARGET_NUMBER > eightyFivePercent) {
		color = 'green';
		message = `The secret target is greater than 85% of your number.`;
	}

	res.json({ color, message });
});

app.listen(port, () => {
	console.log(`Server listening on port ${port}`);
});
