function showError(error) {
    document.getElementById('errortext').textContent = error;
}

async function register() {
    console.log('Sending request')
    try {
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        })

        if (response.ok) {
            window.location = "verify"
        } else {
            const data = await response.json();
            if(data.error == 'Validation failed') {
                const firstError = Object.entries(data.details)[0][1][0];
                showError(firstError)
            } else if (response.status == 401) {
                showError(data.error);
            }
        }
    } catch (err) {
        console.log('Failed sending request to server:', err)
    }
}

document.getElementById("submit").addEventListener("click", register);