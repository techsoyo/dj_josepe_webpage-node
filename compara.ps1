# Lista con archivos origen y su destino
$filesToVerify = @{
    "frontend/app/globals.css" = "frontend_new/app/(public)/globals.css"
    "frontend/app/layout.js" = "frontend_new/app/layout.js"
    "frontend/app/not-found.js" = "frontend_new/app/not-found.js"
    "frontend/app/page_simple.js" = "frontend_new/app/(public)/page_simple.js"
    "frontend/app/page.js" = "frontend_new/app/(public)/page.js"
    "frontend/app/(public)/about/page.js" = "frontend_new/app/(public)/about/page.js"
    "frontend/app/admin/dashboard/page.js" = "frontend_new/app/(admin)/admin/dashboard/page.js"
    "frontend/app/admin/login/page.js" = "frontend_new/app/(admin)/login/page.js"
    "frontend/app/contact/page.js" = "frontend_new/app/(public)/contact/page.js"
    "frontend/app/contact/components/ContactForm.js" = "frontend_new/components/public/ContactForm.js"
    "frontend/app/contact/styles/minimalist.module.css" = "frontend_new/app/(public)/contact/styles/minimalist.module.css"
    "frontend/app/events/page.js" = "frontend_new/app/(public)/events/page.js"
    "frontend/app/gallery/page.js" = "frontend_new/app/(public)/gallery/page.js"
    "frontend/app/home/page.js" = "frontend_new/app/(public)/home/page.js"
    "frontend/app/sets/page.js" = "frontend_new/app/(public)/sets/page.js"
    "frontend/app/testimonials/page.js" = "frontend_new/app/(public)/testimonials/page.js"
    "frontend/components/AdminAccess.js" = "frontend_new/components/admin/AdminAccess.js"
    "frontend/components/AnimatedText.js" = "frontend_new/components/public/AnimatedText.js"
    "frontend/components/ContactForm.js" = "frontend_new/components/public/ContactForm.js"
    "frontend/components/EventList.js" = "frontend_new/components/public/EventList.js"
    "frontend/components/Footer.js" = "frontend_new/components/public/Footer.js"
    "frontend/components/Navbar.js" = "frontend_new/components/public/Navbar.js"
    "frontend/components/ScrollAnimations.js" = "frontend_new/components/public/ScrollAnimations.js"
    "frontend/components/SetsGrid.js" = "frontend_new/components/public/SetsGrid.js"
    "frontend/components/TestimonialsList.js" = "frontend_new/components/public/TestimonialsList.js"
    "frontend/components/VideoSection.js" = "frontend_new/components/public/VideoSection.js"
    "frontend/public/favicon.ico" = "frontend_new/public/favicon.ico"
    "frontend/public/favicon.svg" = "frontend_new/public/favicon.svg"
    "frontend/public/logo (1).svg" = "frontend_new/public/logo (1).svg"
    "frontend/public/logo_blanco.png" = "frontend_new/public/logo_blanco.png"
    "frontend/public/logo.png" = "frontend_new/public/logo.png"
    "frontend/public/video-dj.mp4" = "frontend_new/public/video-dj.mp4"
    "frontend/services/api.js" = "frontend_new/services/api.js"
    "frontend/services/authService.js" = "frontend_new/services/authService.js"
    "frontend/services/contactService.js" = "frontend_new/services/contactService.js"
    "frontend/services/dashboardService.js" = "frontend_new/services/dashboardService.js"
    "frontend/services/eventsService.js" = "frontend_new/services/eventsService.js"
    "frontend/services/fileService.js" = "frontend_new/services/fileService.js"
    "frontend/services/notificationsService.js" = "frontend_new/services/notificationsService.js"
    "frontend/services/setsService.js" = "frontend_new/services/setsService.js"
    "frontend/services/settingsService.js" = "frontend_new/services/settingsService.js"
    "frontend/services/testimonialsService.js" = "frontend_new/services/testimonialsService.js"
}

foreach ($source in $filesToVerify.Keys) {
    $dest = $filesToVerify[$source]
    if (-not (Test-Path $dest)) {
        Write-Host "[ERROR] Missing destination file: $dest"
        continue
    }
    # Verificar contenido por hash SHA256
    $hashSource = (Get-FileHash $source -Algorithm SHA256).Hash
    $hashDest = (Get-FileHash $dest -Algorithm SHA256).Hash
    if ($hashSource -eq $hashDest) {
        Write-Host "[OK] $dest matches the original."
    }
    else {
        Write-Host "[ERROR] $dest does not match the original file."
    }
}
