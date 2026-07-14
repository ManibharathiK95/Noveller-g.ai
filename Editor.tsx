import React, { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { Pagination } from 'tiptap-pagination-plus';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, AlignmentType } from 'docx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Noveller() {
  const [title, setTitle] = useState("My Novel Title");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Pagination.configure({
        pageHeight: 1123, // This creates the 40-50 line limit per page
        pageWidth: 794,
        pageMargin: 70,
      }),
    ],
    content: `<h1>${title}</h1><p>Start writing here...</p>`,
  });

  if (!editor) return null;

  // Function to save as Word
  const downloadWord = async () => {
    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({ children: [new TextRun({ text: title, bold: true, size: 32 })], alignment: AlignmentType.CENTER }),
          new Paragraph({ children: [new TextRun(editor.getText())] }),
        ],
      }],
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${title}.docx`);
  };

  // Function to save as PDF
  const downloadPDF = async () => {
    const pages = document.querySelectorAll('.tiptap-page');
    const pdf = new jsPDF('p', 'mm', 'a4');
    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i] as HTMLElement);
      if (i > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    }
    pdf.save(`${title}.pdf`);
  };

  return (
    <div style={{ backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      {/* TOOLBAR */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'white', padding: '10px', display: 'flex', gap: '10px', justifyContent: 'center', borderBottom: '1px solid #ddd' }}>
        <button onClick={() => editor.chain().focus().toggleBold().run()} style={{ padding: '5px 10px', border: '1px solid #ccc' }}><b>B</b></button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} style={{ padding: '5px 10px', border: '1px solid #ccc' }}><i>I</i></button>
        <button onClick={() => editor.chain().focus().setTextAlign('left').run()} style={{ padding: '5px' }}>Left</button>
        <button onClick={() => editor.chain().focus().setTextAlign('center').run()} style={{ padding: '5px' }}>Center</button>
        <button onClick={() => editor.chain().focus().setTextAlign('justify').run()} style={{ padding: '5px' }}>Justify</button>
        <button onClick={downloadWord} style={{ backgroundColor: 'blue', color: 'white', padding: '5px 10px', borderRadius: '4px' }}>Save Word</button>
        <button onClick={downloadPDF} style={{ backgroundColor: 'red', color: 'white', padding: '5px 10px', borderRadius: '4px' }}>Save PDF</button>
      </div>

      {/* WRITING AREA */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '40px' }}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
