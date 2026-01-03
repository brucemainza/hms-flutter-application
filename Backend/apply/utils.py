from django.template import Template, Context
from django.utils import timezone
from django.core.files.base import ContentFile
import io
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from .models import Contract

def render_contract_html(contract, show_landlord_signature=True, show_applicant_signature=True):
    """
    Render contract HTML for MVP - no room assignment shown.
    Room placement handled manually by caretaker.
    """
    applicant = contract.applicant
    block = contract.hostel_block
    landlord = block.landlord if block else None
    
    landlord_signature_url = ""
    applicant_signature_url = ""
    
    # Get landlord signature from User model
    if landlord and show_landlord_signature and getattr(landlord, "landlord_signature", None):
        try:
            landlord_signature_url = landlord.landlord_signature.url
        except (ValueError, AttributeError):
            landlord_signature_url = ""
    
    if show_applicant_signature and contract.applicant_signature:
        try:
            applicant_signature_url = contract.applicant_signature.url
        except (ValueError, AttributeError):
            applicant_signature_url = ""
    
    html = f"""
    <html>
    <head><title>Accommodation Contract</title></head>
    <body>
        <h1>Accommodation Contract</h1>
        
        <h2>Hostel Information</h2>
        <p><strong>Hostel Name:</strong> {block.name if block else 'N/A'}</p>
        <p><strong>Location:</strong> {block.location if block else 'N/A'}</p>
        <p><strong>Rent Amount:</strong> K{contract.rent_amount}</p>
        <p><em>Note: Room assignment will be provided by the caretaker upon arrival.</em></p>
        
        <h2>Tenant Information</h2>
        <p><strong>Name:</strong> {applicant.name}</p>
        <p><strong>Email:</strong> {applicant.email}</p>
        <p><strong>Phone:</strong> {applicant.phone or 'N/A'}</p>
        <p><strong>NRC Number:</strong> {applicant.nrc_number or 'N/A'}</p>
        
        <h2>Contract Period</h2>
        <p><strong>Start Date:</strong> {contract.effective_start_date or 'TBD'}</p>
        <p><strong>End Date:</strong> {contract.effective_end_date or 'TBD'}</p>
        
        <h2>Caretaker Contact</h2>
        <p><strong>Name:</strong> {block.caretaker_name or 'N/A'}</p>
        <p><strong>Phone:</strong> {block.caretaker_phone or 'N/A'}</p>
        
        <h2>Terms and Conditions</h2>
        <p>{block.hostel_terms or 'No specific terms provided.'}</p>
        
        <h2>Rules</h2>
        <p>{block.rules or 'No specific rules provided.'}</p>
        
        <h2>Signatures</h2>
        <div>
            <p><strong>Landlord:</strong></p>
            {'<img src="' + landlord_signature_url + '" height="80" />' if landlord_signature_url else '<p>Pending</p>'}
        </div>
        <div>
            <p><strong>Tenant:</strong></p>
            {'<img src="' + applicant_signature_url + '" height="80" />' if applicant_signature_url else '<p>Pending</p>'}
        </div>
        
        <p><em>Contract generated on {timezone.now().strftime("%Y-%m-%d %H:%M")}</em></p>
    </body>
    </html>
    """
    return html
    # Get the landlord signature field
    landlord_signature_url = ""
    # landlord signature lives on the User model now
    if landlord and show_landlord_signature and getattr(landlord, 'landlord_signature', None):
        try:
            landlord_signature_url = landlord.landlord_signature.url
        except (ValueError, AttributeError):
            landlord_signature_url = ""
    ctx = {
        "applicant_name": contract.applicant_name or "",
        "applicant_email": application.applicant.email if application else "",
        "landlord_name": landlord.name if landlord else "Hostel Management",
        "block_name": block.name if block else "N/A",
        "block_address": block.location if block else "N/A",  # Using 'location' from your model
        "start_date": contract.start_date.strftime("%B %d, %Y") if contract.start_date else "N/A",
        "end_date": contract.end_date.strftime("%B %d, %Y") if contract.end_date else "N/A",
        "stay_duration_months": contract.stay_duration_months or "N/A",
        "room_number": f"Room {room.room_number}" if room else "To be assigned",
        "payment_deadline": contract.payment_deadline.strftime("%B %d, %Y") if contract.payment_deadline else "N/A",
        
        # Block-specific rules from HostelBlock
        "rules": block.rules if (block and block.rules) else "No specific rules provided.",
        
        # Signatures - landlord signature only shown if show_landlord_signature=True
        "show_landlord_signature": show_landlord_signature,
        "landlord_signature_url": landlord_signature_url,
        "applicant_signature_url": contract.signature_image.url if contract.signature_image else "",
        
        "signed_at": contract.signed_at.strftime("%B %d, %Y at %I:%M %p") if contract.signed_at else "",
        "contract_date": timezone.now().strftime("%B %d, %Y"),
    }
    
    tpl = Template(template_string)
    return tpl.render(Context(ctx))


def html_to_pdf_and_attach(
        contract, 
        html_string: Optional[str] = None, 
        sanitize: bool = True
    ) -> 'Contract':
    """
    Convert HTML to PDF using xhtml2pdf and attach to contract.signed_document.

    Args:
        contract: Contract instance to attach PDF to
        html_string: Optional pre-rendered HTML string. If None, will render using render_contract_html().
        sanitize: If True, sanitize HTML before conversion (not implemented here).

    Returns:
        Contract: Updated contract instance with signed_document attached.

    Raises:
        Exception: If PDF generation fails.
    """
    from xhtml2pdf import pisa
    
    if not html_string:
        html_string = render_contract_html(contract, show_landlord_signature=True)
    
    # Create a file-like buffer to receive PDF data
    result = io.BytesIO()
    
    # Convert HTML to PDF
    pdf = pisa.pisaDocument(io.BytesIO(html_string.encode("UTF-8")), result)
    
    if pdf.err:
        raise Exception(f"Error generating PDF: {pdf.err}")
    
    # Get PDF bytes
    pdf_bytes = result.getvalue()
    
    # Create filename
    filename = f"contract_{contract.id}_signed.pdf"
    
    # Save to contract.signed_document field
    contract.signed_document.save(
        filename,
        ContentFile(pdf_bytes),
        save=True
    )
    
    return contract