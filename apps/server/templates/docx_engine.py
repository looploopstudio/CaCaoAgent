import os
import json
from docx import Document

class DocxTemplateEngine:
    def __init__(self, template_path: str = None):
        self.template_path = template_path
        
    def render_meeting_minutes(self, meeting_data: dict, output_path: str):
        """
        Takes structured meeting JSON and renders it into a .docx file.
        In a full app, this replaces {{ placeholders }} in a user-provided template.
        For now, this generates a generic document based on the JSON.
        """
        doc = Document()
        
        # Title
        title = meeting_data.get("meeting_title", "Meeting Minutes")
        doc.add_heading(title, 0)
        
        # Summary
        doc.add_heading('Executive Summary', level=1)
        doc.add_paragraph(meeting_data.get("meeting_summary", "No summary provided."))
        
        # Discussion Points
        doc.add_heading('Key Discussion Points', level=1)
        for point in meeting_data.get("discussion_points", []):
            p = doc.add_paragraph(style='List Bullet')
            p.add_run(point.get("topic", "") + ": ").bold = True
            p.add_run(point.get("summary", ""))
            
        # Decisions
        doc.add_heading('Decisions Made', level=1)
        for decision in meeting_data.get("decisions", []):
            doc.add_paragraph(decision, style='List Bullet')
            
        # Action Items
        doc.add_heading('Action Items', level=1)
        for item in meeting_data.get("action_items", []):
            task = item.get("task", "")
            owner = item.get("owner", "Unassigned")
            due = item.get("due_date", "No date")
            doc.add_paragraph(f"{task} (Owner: {owner}, Due: {due})", style='List Number')
            
        doc.save(output_path)
        return output_path
