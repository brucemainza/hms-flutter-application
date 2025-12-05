from django.template import Template, Context
from django.utils import timezone
from django.core.files.base import ContentFile
import io
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from .models import Contract

def render_contract_html(contract, show_landlord_signature: bool = True) -> str:
    """
    Build contract HTML with block rules and conditional landlord signature.
    
    Args:
        contract: Contract instance
        show_landlord_signature: If False, hides landlord signature (for preview)

    Returns:
        str: Rendered HTML string
    """
    application = contract.application
    block = application.block if application else None
    landlord = block.landlord if block else None 
    room = contract.room

    template_string = """
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Housing Contract</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
            h1 { text-align: center; color: #333; border-bottom: 3px solid #333; padding-bottom: 10px; }
            h2 { color: #555; margin-top: 30px; }
            .section { margin: 20px 0; }
            .rules { background: #f9f9f9; padding: 15px; border-left: 4px solid #333; white-space: pre-wrap; }
            .signatures { margin-top: 50px; }
            .signature-box { width: 45%; display: inline-block; text-align: center; padding: 20px; border: 1px solid #ddd; margin: 10px; }
            .signature-box img { max-width: 250px; max-height: 100px; border: 1px solid #ccc; margin: 10px 0; }
            .signature-box p { margin: 5px 0; }
            .placeholder { color: #999; font-style: italic; padding: 20px; }
        </style>
    </head>
    <body>
        <h1>Student Housing Contract</h1>
        
        <div class="section">
            <h2>1. Parties to the Agreement</h2>
            <p><strong>Landlord:</strong> {{ landlord_name }}</p>
            <p><strong>Hostel Block:</strong> {{ block_name }}</p>
            <p><strong>Address:</strong> {{ block_address }}</p>
            <p><strong>Tenant (Applicant):</strong> {{ applicant_name }}</p>
            <p><strong>Email:</strong> {{ applicant_email }}</p>
        </div>

        <div class="section">
            <h2>2. Terms of Occupancy</h2>
            <p><strong>Start Date:</strong> {{ start_date }}</p>
            <p><strong>End Date:</strong> {{ end_date }}</p>
            <p><strong>Duration:</strong> {{ stay_duration_months }} months</p>
            <p><strong>Room Assigned:</strong> {{ room_number }}</p>
            <p><strong>Payment Deadline:</strong> {{ payment_deadline }}</p>
        </div>

        {% if rules %}
        <div class="section">
            <h2>3. Hostel Rules and Regulations</h2>
            <div class="rules">{{ rules }}</div>
        </div>
        {% endif %}

        <div class="section">
            <h2>4. Agreement</h2>
            <p>The Tenant agrees to occupy the assigned bedspace in the specified hostel block 
            for the duration stated above. The Tenant shall comply with all hostel rules and regulations 
            as set forth in Section 3 of this contract.</p>
            
            <p>Both parties acknowledge that this is a legally binding agreement.</p>
        </div>

        <div class="signatures">
            <div class="signature-box">
                <p><strong>Landlord Signature:</strong></p>
                {% if show_landlord_signature and landlord_signature_url %}
                    <img src="{{ landlord_signature_url }}" alt="Landlord Signature"/>
                    <p>{{ landlord_name }}</p>
                    <p>Date: {{ contract_date }}</p>
                {% else %}
                    <p class="placeholder">[Signature will appear after contract submission]</p>
                {% endif %}
            </div>
            
            <div class="signature-box">
                <p><strong>Applicant Signature:</strong></p>
                {% if applicant_signature_url %}
                    <img src="{{ applicant_signature_url }}" alt="Applicant Signature"/>
                    <p>{{ applicant_name }}</p>
                    <p>Date: {{ signed_at }}</p>
                {% else %}
                    <p class="placeholder">[Please sign above]</p>
                {% endif %}
            </div>
        </div>
    </body>
    </html>
    """
    # Get the landlord signature field
    landlord_signature_url = ""
    if block and show_landlord_signature and block.landlord_signature:
        # Check for landlord_signature field
        if hasattr(block, 'landlord_signature'):
            signature_field = getattr(block, 'landlord_signature')
            if signature_field:
                try:
                    landlord_signature_url = signature_field.url
                except (ValueError, AttributeError):
                    pass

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