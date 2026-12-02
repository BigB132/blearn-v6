let subjects = [];
let schedule;

function addTime() {
    for (const day of schedule) {
        day.push("")
    }

    generateEditTable()
}

function showError(error) {
    console.log(error);
    document.getElementById('errortext').textContent = error;
}

function getSubjectName(id) {
    console.log(id)
    for (const subject of subjects) {
        if (subject._id === id) {
            return subject.name;
        }
    }

    return id;
}

async function fetchSubjects() {
    try {
        const response = await fetch('/api/mainModules/subjects');
        if(response.ok) {
            const data = await response.json();
            console.log("Subjects:", data);
            subjects = data;
        } else {
            console.log("Something went wrong while fetching subjects")
        }
    } catch (err) {
        console.log("Error while fetching subjects:", err);
    }

    fetchSchedule();
}

async function fetchSchedule() {

    try {
        const response = await fetch('/api/mainModules/schedule');
        if(response.ok) {
            const data = await response.json();
            console.log("Schedule:", data);
            schedule = data;
        } else {
            console.log("Something went wrong while fetching the schedule")
        }
    } catch (err) {
        console.log("Error while fetching the schedule:", err);
    }

    generateTable()
}

function generateTable() {

    function cell( content ) {

        const text = document.createElement('p');
        text.textContent = content;

        const cell = document.createElement('div');
        cell.className = "cell";

        cell.appendChild(text)

        return cell;

    }

    const columnTitles = [ "Time", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" ]

    function generateColumn(data, index, rowcount) {

        const column = document.createElement('div');
        column.className = "column";

        column.appendChild(cell(columnTitles[index]))

        for (let i = 0; i < rowcount; i++) {
            column.appendChild(cell(getSubjectName(data[i])))
        }

        return column;

    }

    const table = document.createElement('div');
    table.className = "table";
    
    const rowcount = schedule[0].length;

    for (let i = 0; i < 6; i++) {
        table.appendChild(generateColumn(schedule[i] || [], i, rowcount))
    }

    document.getElementById("schedule").replaceChildren(table);
}

function generateEditTable() {

    function cell( content ) {

        const text = document.createElement('p');
        text.textContent = content;

        const cell = document.createElement('div');
        cell.className = "cell";

        cell.appendChild(text)

        return cell;

    }

    function cellWithButton( label, classname, action ) {

        const btn = document.createElement('button');
        btn.textContent = label;
        btn.className = classname;
        btn.addEventListener('click', action);

        const cell = document.createElement('div');
        cell.className = "cell";

        cell.appendChild(btn);

        return cell;

    }

    function subjectSelector(subjectId, columnIndex, cellIndex) {

        const select = document.createElement('select');
        select.addEventListener('input', () => {
            schedule[columnIndex][cellIndex] = select.value;
            console.log('value changed. new schedule:')
        })

        const option = document.createElement('option');
        option.value = "";
        option.textContent = "none";
        select.appendChild(option)

        subjects.forEach(s => {
            const option = document.createElement('option');
            option.value = s._id;
            option.textContent = s.name;
            if(s._id == subjectId) {
                option.selected = true;
            }

            select.appendChild(option)
        })

        const cell = document.createElement('div');
        cell.className = "cell";

        cell.appendChild(select)

        return cell;

    }

    const columnTitles = [ "Time", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" ]

    function generateColumn(data, index, rowcount) {

        const column = document.createElement('div');
        column.className = "column";

        column.appendChild(cell(columnTitles[index]))

        if(index == 0) {
            for (let i = 0; i < rowcount; i++) {

                const remove = document.createElement('button');
                remove.textContent = "Remove row";
                remove.className = "removebtn"
                remove.addEventListener('click', () => {
                    console.log(i)
                    schedule.forEach(e => {
                        e.splice(i, 1);
                    })
                    console.log("New schedule:", schedule)
                    generateEditTable();
                })

                const input = document.createElement('input');
                input.type = "time";
                input.value = schedule[0][i]

                input.addEventListener('input', () => { 
                    schedule[0][i] = input.value;
                    console.log(schedule);
                })
                
                const cell = document.createElement('div');
                cell.className = "cell";
                cell.appendChild(remove);
                cell.appendChild(input);

                column.appendChild(cell);
            }
            column.appendChild(cellWithButton("Add time", "submitbtn", addTime));
        } else {
            for (let i = 0; i < rowcount; i++) {
                column.appendChild(subjectSelector(data[i], index, i))
            }

        }


        if(index == 0) {
        } else {
            column.appendChild(cell(""))
        }

        return column;

    }

    const table = document.createElement('div');
    table.className = "table";
    
    const rowcount = schedule[0].length;

    for (let i = 0; i < 6; i++) {
        table.appendChild(generateColumn(schedule[i] || [], i, rowcount))
    }

    document.getElementById("edittable").replaceChildren(table);

}

async function saveEdit() {
    try {
        const response = await fetch('/api/mainModules/schedule', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({schedule})
        })

        if(response.ok) {
            const data = await response.json();
            console.log(response.status)
            if(data.state == 'success') {

                document.getElementById('errortext').textContent = "";
                document.getElementById('successtext').textContent = "Saved!"

                console.log("Successfully saved schedule");
                document.getElementById('cancelbtn').textContent = "Close"

                fetchSchedule();

            } else {
                console.log("Something went wrong while saving schedule");
            }
        } else if (response.status === 400) {
                showError('Please make sure to either give each row a time window or to remove empty rows.')
        } else {
            console.log("Something went wrong while saving schedule");
        }
    } catch (err) {
        console.log("Something went wrong while saving schedule:", err)
    }
}

function edit() {
    document.getElementById('editbox').classList = "box"
    document.getElementById('cancelbtn').textContent = "Cancel"
    generateEditTable();
}

function cancelEdit() {
    document.getElementById('editbox').classList = "box hidden"
}



fetchSubjects();

document.getElementById('savebtn').addEventListener('click', saveEdit)
document.getElementById('editbutton').addEventListener('click', edit);
document.getElementById('cancelbtn').addEventListener('click', cancelEdit)