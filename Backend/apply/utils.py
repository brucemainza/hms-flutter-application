from django.template import Template, Context
from django.conf import settings
from django.core.files.base import ContentFile
from django.utils.html import escape
from django.utils import timezone
from weasyprint import HTML
import urllib.request
import bleach

ALLOWED_TAGS = bleach.sanitizer.ALLOWED_TAGS + ['p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'u', 'ul', 'ol', 'li', 'a', 'img']
ALLOWED_ATTRIBUTES = {"*": ["style"], "a": ["href", "title"], "img": ["src", "alt", "title", "width", "height"]}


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
        "applicaion": getattr(contract, "application", None),
        "block": getattr(getattr(contract, "application", None), "block", None),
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
    base_url = base_url or getattr(settings, "STATIC_ROOT", None) or getattr(settings, "STATIC_URL", "/")
    return HTML(string=html, base_url=base_url).write_pdf()

def html_to_pdf_and_attach(contract, html_string=None, html_url=None, filename=None, sanitize=True):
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
    
    pdf_bytes = render_contract_pdf_bytes_from_html(html_string)
    if not filename:
        filename = f"contract_app{getattr(contract, 'application_id', 'unknown')}.pdf"

    contract.signed_document.save(
        filename, ContentFile(pdf_bytes), save=True
    )
    contract.signed_at = timezone.now()
    contract.save(update_fields=["signed_document", "signed_at"])
    return contract.signed_document.name