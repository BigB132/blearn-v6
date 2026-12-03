let subjects;

async function fetchSubjects() {
    try {
        const response = await fetch('/api/mainModules/subjects');

        if (response.ok) {
            const data = await response.json();
            subjects = data;
            insertSubjects();
        }
    } catch (err) {
        console.log("Error while fetching subjects:", err);
    }
}

function insertSubjects() {
    const select = document.getElementById('subject');

    for (const subject of subjects) {
        const option = document.createElement('option');
        option.textContent = subject.name;
        option.value = subject.value;

        select.appendChild(option);
    }
    console.log("Successfully loaded subjects");
}

fetchSubjects();

document.getElementById('duedate').addEventListener('input', () => {
    console.log(document.getElementById('duedate').value)
})