const appointmentForm = document.querySelector("#appointment-form");
const appointmentDate = document.querySelector("#appointment-date");
const countryCodeSelect = document.querySelector('[name="countryCode"]');
const customCountryCodeField = document.querySelector("#custom-country-code-field");
const customCountryCodeInput = document.querySelector('[name="customCountryCode"]');

if (
    !(appointmentForm instanceof HTMLFormElement) ||
    !(appointmentDate instanceof HTMLInputElement) ||
    !(countryCodeSelect instanceof HTMLSelectElement) ||
    !(customCountryCodeField instanceof HTMLLabelElement) ||
    !(customCountryCodeInput instanceof HTMLInputElement)
) {
    throw new Error("The appointment form or date field is missing.");
}

countryCodeSelect.addEventListener("change", () => {
    const needsCustomCode = countryCodeSelect.value === "other";
    customCountryCodeField.hidden = !needsCustomCode;
    customCountryCodeInput.required = needsCustomCode;

    if (!needsCustomCode) {
        customCountryCodeInput.value = "";
    }
});

const now = new Date();
const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
appointmentDate.min = localToday;

appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!appointmentForm.reportValidity()) {
        return;
    }

    const formData = new FormData(appointmentForm);
    const enteredPhone = String(formData.get("customerPhone") || "").trim();
    const rawPhone = enteredPhone.replace(/\D/g, "");
    const countryCode = String(
        formData.get("countryCode") === "other"
            ? formData.get("customCountryCode")
            : formData.get("countryCode")
    );
    const countryDigits = countryCode.replace(/\D/g, "");
    const nationalNumber = enteredPhone.startsWith("+") && rawPhone.startsWith(countryDigits)
        ? rawPhone.slice(countryDigits.length)
        : rawPhone.replace(/^0+/, "");
    const internationalPhone = nationalNumber
        ? `${countryCode} ${nationalNumber}`
        : "Not provided";
    const details = [
        "Hello, I’d like to request an appointment.",
        `Name: ${formData.get("customerName")}`,
        `Email: ${formData.get("customerEmail")}`,
        `Service: ${formData.get("service")}`,
        `Preferred date: ${formData.get("date")}`,
        `Preferred time: ${formData.get("time")}`,
        `Phone: ${internationalPhone}`,
        `Project details: ${formData.get("projectDetails") || "Not provided"}`
    ];

    window.location.href = `https://wa.me/2349124090761?text=${encodeURIComponent(details.join("\n"))}`;
});