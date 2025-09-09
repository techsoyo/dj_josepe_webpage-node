# Función para copiar archivo creando carpetas si no existen
function Copy-WithFolderCreation {
    param (
        [string]$Source,
        [string]$Destination
    )

    $dir = Split-Path -Parent $Destination
    if (-not (Test-Path $dir)) {
        New-Item -Path $dir -ItemType Directory -Force | Out-Null
    }

    Copy-Item -Path $Source -Destination $Destination -Force
}

Copy-WithFolderCreation "frontend/app/globals.css" "frontend_new/app/(public)/globals.css"
Copy-WithFolderCreation "frontend/app/layout.js" "frontend_new/app/layout.js"
Copy-WithFolderCreation "frontend/app/not-found.js" "frontend_new/app/not-found.js"
Copy-WithFolderCreation "frontend/app/page_simple.js" "frontend_new/app/(public)/page_simple.js"
Copy-WithFolderCreation "frontend/app/page.js" "frontend_new/app/(public)/page.js"

# Carpeta (admin) entera (recursiva)
if (-not (Test-Path "frontend_new/app/(admin)")) {
    New-Item -Path "frontend_new/app/(admin)" -ItemType Directory -Force | Out-Null
}
Copy-Item -Path "frontend/app/(admin)/" -Destination "frontend_new/app/(admin)/" -Recurse -Force

Copy-WithFolderCreation "frontend/app/(public)/about/page.js" "frontend_new/app/(public)/about/page.js"
# No copiar frontend/app/about/page.js duplicado

Copy-WithFolderCreation "frontend/app/admin/dashboard/page.js" "frontend_new/app/(admin)/admin/dashboard/page.js"
Copy-WithFolderCreation "frontend/app/admin/login/page.js" "frontend_new/app/(admin)/login/page.js"
Copy-WithFolderCreation "frontend/app/contact/page.js" "frontend_new/app/(public)/contact/page.js"
Copy-WithFolderCreation "frontend/app/contact/components/ContactForm.js" "frontend_new/components/public/ContactForm.js"
Copy-WithFolderCreation "frontend/app/contact/styles/minimalist.module.css" "frontend_new/app/(public)/contact/styles/minimalist.module.css"
Copy-WithFolderCreation "frontend/app/events/page.js" "frontend_new/app/(public)/events/page.js"
Copy-WithFolderCreation "frontend/app/gallery/page.js" "frontend_new/app/(public)/gallery/page.js"
Copy-WithFolderCreation "frontend/app/home/page.js" "frontend_new/app/(public)/home/page.js"
Copy-WithFolderCreation "frontend/app/sets/page.js" "frontend_new/app/(public)/sets/page.js"
Copy-WithFolderCreation "frontend/app/testimonials/page.js" "frontend_new/app/(public)/testimonials/page.js"

# Componentes
Copy-WithFolderCreation "frontend/components/AdminAccess.js" "frontend_new/components/admin/AdminAccess.js"
Copy-WithFolderCreation "frontend/components/AnimatedText.js" "frontend_new/components/public/AnimatedText.js"
Copy-WithFolderCreation "frontend/components/ContactForm.js" "frontend_new/components/public/ContactForm.js"
Copy-WithFolderCreation "frontend/components/EventList.js" "frontend_new/components/public/EventList.js"
Copy-WithFolderCreation "frontend/components/Footer_backup.js" "frontend_new/components/public/Footer_backup.js"
Copy-WithFolderCreation "frontend/components/Footer.js" "frontend_new/components/public/Footer.js"
Copy-WithFolderCreation "frontend/components/Navbar.js" "frontend_new/components/public/Navbar.js"
Copy-WithFolderCreation "frontend/components/ScrollAnimations.js" "frontend_new/components/public/ScrollAnimations.js"
Copy-WithFolderCreation "frontend/components/SetsGrid.js" "frontend_new/components/public/SetsGrid.js"
Copy-WithFolderCreation "frontend/components/TestimonialsList.js" "frontend_new/components/public/TestimonialsList.js"
Copy-WithFolderCreation "frontend/components/VideoSection copy.js" "frontend_new/components/public/VideoSection copy.js"
Copy-WithFolderCreation "frontend/components/VideoSection.js" "frontend_new/components/public/VideoSection.js"

# Carpeta public entera (si no existe solo crea y copia)
if (-not (Test-Path "frontend_new/public")) {
    New-Item -Path "frontend_new/public" -ItemType Directory -Force | Out-Null
}
Copy-Item -Path "frontend/public/*" -Destination "frontend_new/public/" -Recurse -Force

# Servicios
Copy-WithFolderCreation "frontend/services/api.js" "frontend_new/services/api.js"
Copy-WithFolderCreation "frontend/services/authService.js" "frontend_new/services/authService.js"
Copy-WithFolderCreation "frontend/services/contactService.js" "frontend_new/services/contactService.js"
Copy-WithFolderCreation "frontend/services/dashboardService.js" "frontend_new/services/dashboardService.js"
Copy-WithFolderCreation "frontend/services/eventsService.js" "frontend_new/services/eventsService.js"
Copy-WithFolderCreation "frontend/services/fileService.js" "frontend_new/services/fileService.js"
Copy-WithFolderCreation "frontend/services/notificationsService.js" "frontend_new/services/notificationsService.js"
Copy-WithFolderCreation "frontend/services/setsService.js" "frontend_new/services/setsService.js"
Copy-WithFolderCreation "frontend/services/settingsService.js" "frontend_new/services/settingsService.js"
Copy-WithFolderCreation "frontend/services/testimonialsService.js" "frontend_new/services/testimonialsService.js"

Write-Host "Copia completada."