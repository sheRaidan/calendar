// ---------- view particular day ----------
var popup = document.getElementById('view');
var heading = document.getElementById('date');
var thisMonth = document.getElementById("month").innerHTML;

function view(date){
    if (date%10 == 1 && date != 11){
        heading.innerHTML = `${thisMonth} ${date}st`;
    }else if (date%10 == 2 && date != 12){
        heading.innerHTML = `${thisMonth} ${date}nd`;
    }else if (date%10 == 3 && date != 13){
        heading.innerHTML = `${thisMonth} ${date}rd`;
    }else{
        heading.innerHTML = `${thisMonth} ${date}th`;
    }

    // var calSection = document.getElementById(`d${date}`);
    // var article = calSection.querySelector("article");

    // if(article !== null){
    //     article.innerHTML += article.dataset.itemId;
    //     console.log(article.dataset.itemId);
    // }

    var addButton = document.querySelectorAll('.addToCal');
    var collection = document.getElementById("tasklistHolder");
    var tasks = collection.querySelectorAll("article");
    var energy = collection.querySelectorAll(".energy");

    var idList = [];
    var count = 0;

    var size = [];

    tasks.forEach(task => {
        // console.log(task.dataset.itemId);
        idList.push(task.dataset.itemId);
    });

    energy.forEach(energy => {
        size.push(energy.innerHTML);
    });

    addButton.forEach(button => {
        // console.log(size);
        button.setAttribute('onclick', `addToCal('${idList[count]}', ${size[count]}, ${date})`);
        count++;
    });

    // console.log(heading.innerHTML);
    popup.classList.remove("hide");
}

// ---------- add activity ----------

function addToCal(id, size, date){
  var d = new Date();
  var month = d.getMonth();

  const entries = new Map([
    ["task", id],
    ["size", size],
    ["date", {month: month, day: date}]
  ]);

  const url = '/api/date-item';
//   setBusy(true);

  try {
    const response = fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entries)
    });
    if (!response.ok) {
      const body = response.json().catch(() => ({}));
      throw new Error(body.error || 'Unable to save the activity. Please try again.');
    }
  } catch (error) {
    // formStatus.textContent = error.message || 'Unable to save the activity. Please try again.';
  } finally {
    // setBusy(false);
  }

  popup.classList.add("hide");
}

// ---------- view particular activity ----------