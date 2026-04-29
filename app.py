import streamlit as st
import os

st.set_page_config(
    page_title="BookVault — Library Management System",
    page_icon="📚",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Hide Streamlit's default UI chrome for a clean embed
st.markdown("""
<style>
    #MainMenu {visibility: hidden;}
    header {visibility: hidden;}
    footer {visibility: hidden;}
    .stApp > header {display: none;}
    .block-container {
        padding: 0 !important;
        max-width: 100% !important;
    }
    [data-testid="stSidebar"] {display: none;}
    .stMainBlockContainer {padding: 0 !important;}
    iframe {border: none !important;}
</style>
""", unsafe_allow_html=True)

# Read the source files
base_dir = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(base_dir, "style.css"), "r", encoding="utf-8") as f:
    css = f.read()

with open(os.path.join(base_dir, "script.js"), "r", encoding="utf-8") as f:
    js = f.read()

with open(os.path.join(base_dir, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()

# Inject CSS and JS inline (replace external links)
html = html.replace(
    '<link rel="stylesheet" href="style.css">',
    f"<style>{css}</style>"
)
html = html.replace(
    '<script src="script.js"></script>',
    f"<script>{js}</script>"
)

# Render the full app
st.components.v1.html(html, height=900, scrolling=True)
