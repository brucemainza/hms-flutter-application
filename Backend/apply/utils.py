from django.template import Template, Context
from django.conf import settings
from django.core.files.base import ContentFile
from django.utils.html import escape
from django.utils import timezone
import urllib.request
import bleach

ALLOWED_TAGS = list(getattr(bleach.sanitizer, "ALLOWED_TAGS", [])) + ['p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'u', 'ul', 'ol', 'li', 'a', 'img']
ALLOWED_ATTRIBUTES = {"*": ["style"], "a": ["href", "title"], "img": ["src", "alt", "title", "width", "height"]}

def _get_weasyprint_imports():
    """Lazy import WeasyPrint components to avoid import errors if WeasyPrint is not installed."""
    try:
        from weasyprint import HTML
        return HTML
    except Exception:
        return None

def render_contract_html(contract):
    """
    Build an HTML string from a Contract and its ContractTemplate (if present).
    Uses django templates so templates can include placeholders like {{ applicant_name }}.
    """
    # Choose template source
    if contract.template and getattr(contract.template, 'body', None):
        template_string = contract.template.body
    else:
        # fallback minimal HTML template
        template_string = """
        <html>
        <body>
        <h1>Housing Contract</h1>
        <p>This contract is made between {{ landlord_name }} and {{ applicant_name }}.</p>
        <p>Start Date: {{ start_date }}</p>
        <p>End Date: {{ end_date }}</p>
        <p>Duration of Stay: {{ stay_duration_months }} months</p>
        <hr/>
        <div>{{body|safe}}</div>
        </body>
        </html>
        """

    ctx = {
        "applicant_name": contract.applicant_name or getattr(getattr(contract, "application", None).applicant, "email", ""),
        "start_date": contract.start_date,
        "end_date": contract.end_date,
        "stay_duration_months": contract.stay_duration_months,
        "body": escape(getattr(contract.template, "body", "")),
        "application": getattr(contract, "application", None),
        "block": getattr(getattr(contract, "application", None), "block", None),
        "landlord_name": getattr(getattr(contract.template, "landlord", None), "name", "Landlord"),
    }
    tpl = Template(template_string)
    return tpl.render(Context(ctx))

def fetch_html_from_url(url, timeout=10):
    """
    Fetch remote HTML content from a given URL.
    """
    with urllib.request.urlopen(url, timeout=timeout) as resp:
        raw = resp.read()
    # try to decode with charset if provided, otherwise default to utf-8
        content_type = resp.headers.get_content_charset() or "utf-8"
    return raw.decode(content_type, errors="replace")

def sanitize_html(html):
    """Sanitize HTML using bleach to allow only safe tags and attributes."""
    return bleach.clean(html, tags=ALLOWED_TAGS, attributes=ALLOWED_ATTRIBUTES)

def render_contract_pdf_bytes_from_html(html, base_url=None):
    #Render PDF from HTML using WeasyPrint
    HTML = _get_weasyprint_imports()
    if HTML is None:
        raise ImportError("WeasyPrint is not installed. Please install it to use PDF rendering features.")
    base_url = base_url or getattr(settings, "STATIC_ROOT", None) or getattr(settings, "STATIC_URL", "/")
    return HTML(string=html, base_url=base_url).write_pdf()

def html_to_pdf_and_attach(contract, html_string=None, html_url=None, filename=None, sanitize=True, allow_fallback=True):
    """
    ccept either html_string or html_url, sanitize it, render to PDF,
    attach to contract.signed_pdf_file and mark signed_at. Does NOT set immutable flag here;
    caller should call contract.mark_immutable() after this if desired.
    """
    if not (html_string or html_url):
        raise ValueError("Either html_string or html_url must be provided.")
    if html_url:
        html_string = fetch_html_from_url(html_url)
    if sanitize:
        html_string = sanitize_html(html_string)

    HTML = _get_weasyprint_imports()
    if not filename:
        filename_root = f"contract_app_{getattr(contract, 'application_id', 'unknown')}"
    else:
        filename_root = filename.rsplit(".", 1)[0]
    if HTML is None and not allow_fallback:
        raise ImportError("WeasyPrint is not installed. Please install it to use PDF rendering features.")

    if HTML is None and allow_fallback:
        # Fallback: attach raw HTML as .html file
        filename_final = f"{filename_root}.html"
        contract.signed_document.save(filename_final, ContentFile(html_string.encode("utf-8")), save=True)
    
    else:
        pdf_bytes = render_contract_pdf_bytes_from_html(html_string)
        filename_final = f"{filename_root}.pdf"
        contract.signed_document.save(filename_final, ContentFile(pdf_bytes), save=True)

    contract.signed_at = timezone.now()
    contract.save(update_fields=["signed_document", "signed_at"])
    return contract.signed_document.name