from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from django.http import HttpResponse
import os
from django.conf import settings

# A fallback view to serve a friendly landing message or serve index.html if built
def frontend_view(request):
    index_path = os.path.join(settings.BASE_DIR, 'static', 'index.html')
    if os.path.exists(index_path):
        with open(index_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read())
    
    # Pre-compiled fallback page if frontend hasn't been built yet
    fallback_html = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Novacare CMS</title>
        <style>
            body { background: #0A0A10; color: #F3F4F6; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .card { background: rgba(22, 22, 38, 0.5); padding: 40px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08); text-align: center; max-width: 500px; }
            h2 { color: #8B5CF6; margin-bottom: 10px; }
            p { color: #9CA3AF; line-height: 1.5; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="card">
            <h2>Novacare Clinic Systems Booted</h2>
            <p>Django REST Framework backend running successfully!</p>
            <p>React Frontend assets will be served here once the build folder is generated.</p>
        </div>
    </body>
    </html>
    """
    return HttpResponse(fallback_html)

urlpatterns = [
    path('admin/', admin.site.urls if hasattr(admin.site, 'urls') else admin.site.name),
    path('api/', include('api.urls')),
    # Catch-all to serve index.html or fallback to SPA index
    re_path(r'^$', frontend_view),
    re_path(r'^(?:.*)/?$', frontend_view),
]
