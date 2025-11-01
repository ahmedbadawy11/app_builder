# import argparse
# import sys
# import traceback

# from agent.graph import agent


# def main():
#     parser = argparse.ArgumentParser(description="Run engineering project planner")
#     parser.add_argument("--recursion-limit", "-r", type=int, default=100,
#                         help="Recursion limit for processing (default: 100)")

#     args = parser.parse_args()

#     try:
#         user_prompt = input("Enter your project prompt: ")
#         result = agent.invoke(
#             {"user_prompt": user_prompt},
#             {"recursion_limit": args.recursion_limit}
#         )
#         print("Final State:", result)
#     except KeyboardInterrupt:
#         print("\nOperation cancelled by user.")
#         sys.exit(0)
#     except Exception as e:
#         traceback.print_exc()
#         print(f"Error: {e}", file=sys.stderr)
#         sys.exit(1)


# if __name__ == "__main__":
#     main()




import streamlit as st
import shutil
import io
import os
import pathlib
import traceback
from agent.graph import agent
from agent.tools import init_project_root, PROJECT_ROOT

# Page configuration
st.set_page_config(
    page_title="Engineering Project Planner",
    page_icon="🛠️",
    layout="centered"
)

def create_zip_from_directory(directory_path):
    """Create an in-memory zip file from a directory."""
    memory_file = io.BytesIO()
    
    # Create zip file in memory
    shutil.make_archive(
        base_name="temp_project",
        format="zip",
        root_dir=directory_path
    )
    
    # Read the created zip file into memory
    with open("temp_project.zip", "rb") as f:
        memory_file.write(f.read())
    
    # Clean up the temporary zip file
    os.remove("temp_project.zip")
    
    memory_file.seek(0)
    return memory_file

def main():
    st.title("🛠️ Engineering Project Planner")
    st.markdown("Generate complete project structures using AI")
    
    # Initialize session state
    if "generated" not in st.session_state:
        st.session_state.generated = False
    if "zip_data" not in st.session_state:
        st.session_state.zip_data = None
    if "project_name" not in st.session_state:
        st.session_state.project_name = "project"
    
    # User input
    user_prompt = st.text_area(
        "Enter your project prompt:",
        placeholder="e.g., Build a colorful modern todo app in HTML, CSS and JS",
        height=100,
        key="prompt_input"
    )
    
    # Recursion limit slider
    recursion_limit = st.slider(
        "Recursion Limit",
        min_value=10,
        max_value=200,
        value=100,
        step=10,
        help="Maximum number of iterations for the agent"
    )
    
    col1, col2 = st.columns([1, 1])
    
    with col1:
        generate_button = st.button("🚀 Generate Project", type="primary", use_container_width=True)
    
    with col2:
        if st.session_state.generated and st.session_state.zip_data:
            st.download_button(
                label="📥 Download ZIP",
                data=st.session_state.zip_data,
                file_name=f"{st.session_state.project_name}.zip",
                mime="application/zip",
                use_container_width=True
            )
    
    # Generate project
    if generate_button:
        if not user_prompt.strip():
            st.error("⚠️ Please enter a project prompt")
            return
        
        st.session_state.generated = False
        st.session_state.zip_data = None
        
        try:
            # Initialize project root
            init_project_root()
            
            # Show progress
            with st.spinner("🔄 Planning your project..."):
                progress_bar = st.progress(0, text="Starting agent...")
                status_text = st.empty()
                
                # Update progress at different stages
                progress_bar.progress(20, text="Creating project plan...")
                
                # Invoke the agent
                result = agent.invoke(
                    {"user_prompt": user_prompt},
                    {"recursion_limit": recursion_limit}
                )
                
                progress_bar.progress(60, text="Generating code files...")
                
                # Check if project directory has files
                if PROJECT_ROOT.exists() and any(PROJECT_ROOT.iterdir()):
                    progress_bar.progress(80, text="Creating ZIP file...")
                    
                    # Create zip file
                    zip_buffer = create_zip_from_directory(PROJECT_ROOT)
                    st.session_state.zip_data = zip_buffer.getvalue()
                    
                    # Extract project name from prompt (simple approach)
                    words = user_prompt.lower().split()
                    if "todo" in words or "calculator" in words or "app" in words:
                        for word in words:
                            if word in ["todo", "calculator", "portfolio", "blog", "shop"]:
                                st.session_state.project_name = f"{word}_app"
                                break
                    else:
                        st.session_state.project_name = "generated_project"
                    
                    progress_bar.progress(100, text="✅ Project generated!")
                    st.session_state.generated = True
                    
                    # Show success message
                    st.success("✅ Project generated successfully!")
                    
                    # Show project statistics
                    file_count = sum(1 for _ in PROJECT_ROOT.rglob("*") if _.is_file())
                    st.info(f"📊 Generated **{file_count}** files")
                    
                    # Display file structure
                    with st.expander("📁 View File Structure"):
                        for file_path in sorted(PROJECT_ROOT.rglob("*")):
                            if file_path.is_file():
                                relative_path = file_path.relative_to(PROJECT_ROOT)
                                st.code(str(relative_path), language=None)
                    
                    st.balloons()
                    st.rerun()
                    
                else:
                    st.warning("⚠️ No files were generated. Please try a different prompt.")
                    
        except KeyboardInterrupt:
            st.error("❌ Operation cancelled by user")
            
        except Exception as e:
            st.error(f"❌ An error occurred: {str(e)}")
            with st.expander("🔍 View Error Details"):
                st.code(traceback.format_exc())
    
    # # Show instructions when no project is generated
    # if not st.session_state.generated:
    #     st.markdown("---")
    #     st.markdown("### 📝 How to use:")
    #     st.markdown("""
    #     1. **Enter a project prompt** describing what you want to build
    #     2. **Adjust the recursion limit** if needed (default: 100)
    #     3. **Click Generate Project** to start the AI agent
    #     4. **Download the ZIP file** once generation is complete
    #     """)
        
    #     st.markdown("### 💡 Example prompts:")
    #     examples = [
    #         "Build a colorful modern todo app in HTML, CSS and JS",
    #         "Create a simple calculator web application",
    #         "Build a responsive portfolio website with dark mode",
    #         "Create a weather dashboard with API integration"
    #     ]
    #     for example in examples:
    #         if st.button(f"📌 {example}", key=example):
    #             st.session_state.prompt_input = example
    #             st.rerun()

if __name__ == "__main__":
    main()
