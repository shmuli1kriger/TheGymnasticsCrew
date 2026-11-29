document.addEventListener("DOMContentLoaded", function() {
    const signupForm = document.querySelector("#signupForm");
    const phoneInput = document.querySelector("#phone");

    phoneInput && phoneInput.addEventListener("input", function() {
            let cleanInput = this.value.replace(/\D/g, ''); 
            if (cleanInput.length <= 3) { 
                this.value = cleanInput; 
            } else if (cleanInput.length <= 6) { 
                this.value = `${cleanInput.slice(0, 3)}-${cleanInput.slice(3)}`; 
            } else { 
                this.value = `${cleanInput.slice(0, 3)}-${cleanInput.slice(3, 6)}-${cleanInput.slice(6, 10)}`; 
            }
            if (cleanInput.length === 10) {
                phoneInput.setCustomValidity(""); 
            } else {
                phoneInput.setCustomValidity("Incomplete phone number"); 
            }
    });
    
    signupForm && signupForm.addEventListener("submit", function(e) {
        if (phoneInput) {
            let cleanPhone = phoneInput.value.replace(/\D/g, '');
            if (cleanPhone.length !== 10) {
                phoneInput.setCustomValidity("Incomplete phone number");
            }
        }
        if (!signupForm.checkValidity()) {
            e.preventDefault();
            e.stopPropagation();
        }
        signupForm.classList.add("was-validated");
    });
});


