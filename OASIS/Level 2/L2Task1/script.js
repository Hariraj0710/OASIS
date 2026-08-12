const display = document.getElementById("display");
const buttons = document.querySelectorAll(".btn");

buttons.forEach(button => {

    button.addEventListener("click", function () {

        const value = this.innerText;

        if (value === "C") {
            display.value = "";
        }

        else if (value === "⌫") {
            display.value = display.value.slice(0, -1);
        }

        else if (value === "=") {

            try {

                if (display.value.includes("/0")) {
                    display.value = "Cannot divide by zero";
                    return;
                }

                const result = eval(display.value);

                if (!isFinite(result)) {
                    display.value = "Cannot divide by zero";
                } else {
                    display.value = result;
                }

            } catch {
                display.value = "Error";
            }

        }

        else {

            if (display.value === "Error" || display.value === "Cannot divide by zero") {
                display.value = "";
            }

            display.value += value;

        }

    });

});