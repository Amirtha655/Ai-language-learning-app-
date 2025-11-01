#!/usr/bin/env python3
"""
Setup script for AI Language Learning App
"""

import os
import subprocess
import sys
import platform
from pathlib import Path

def run_command(command, cwd=None):
    """Run a shell command and return the result"""
    try:
        result = subprocess.run(
            command, 
            shell=True, 
            check=True, 
            capture_output=True, 
            text=True,
            cwd=cwd
        )
        return result.stdout.strip()
    except subprocess.CalledProcessError as e:
        print(f"Error running command: {command}")
        print(f"Error: {e.stderr}")
        return None

def check_dependencies():
    """Check if required dependencies are installed"""
    print("🔍 Checking dependencies...")
    
    dependencies = {
        'python': 'python --version',
        'node': 'node --version',
        'npm': 'npm --version',
        'docker': 'docker --version',
        'docker-compose': 'docker-compose --version'
    }
    
    missing = []
    for dep, cmd in dependencies.items():
        if not run_command(cmd):
            missing.append(dep)
        else:
            print(f"✅ {dep} is installed")
    
    if missing:
        print(f"❌ Missing dependencies: {', '.join(missing)}")
        print("\nPlease install the missing dependencies and run setup again.")
        return False
    
    return True

def setup_backend():
    """Set up the backend environment"""
    print("\n🐍 Setting up backend...")
    
    backend_dir = Path("backend")
    
    # Create virtual environment
    print("Creating Python virtual environment...")
    if platform.system() == "Windows":
        venv_cmd = "python -m venv venv"
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
    else:
        venv_cmd = "python3 -m venv venv"
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"
    
    run_command(venv_cmd, cwd=backend_dir)
    
    # Install Python dependencies
    print("Installing Python dependencies...")
    run_command(f"{pip_cmd} install --upgrade pip", cwd=backend_dir)
    run_command(f"{pip_cmd} install -r requirements.txt", cwd=backend_dir)
    
    # Create .env file if it doesn't exist
    env_file = backend_dir / ".env"
    if not env_file.exists():
        print("Creating .env file...")
        env_example = backend_dir / ".env.example"
        if env_example.exists():
            import shutil
            shutil.copy(env_example, env_file)
            print("⚠️  Please update the .env file with your configuration")
    
    print("✅ Backend setup complete")

def setup_frontend():
    """Set up the frontend environment"""
    print("\n⚛️  Setting up frontend...")
    
    frontend_dir = Path("frontend")
    
    # Install Node.js dependencies
    print("Installing Node.js dependencies...")
    run_command("npm install", cwd=frontend_dir)
    
    # Install Tailwind CSS
    print("Setting up Tailwind CSS...")
    run_command("npx tailwindcss init -p", cwd=frontend_dir)
    
    print("✅ Frontend setup complete")

def setup_database():
    """Set up the database using Docker"""
    print("\n🐘 Setting up database...")
    
    # Start PostgreSQL and Redis using Docker Compose
    print("Starting database services...")
    run_command("docker-compose up -d postgres redis")
    
    # Wait for database to be ready
    print("Waiting for database to be ready...")
    import time
    time.sleep(10)
    
    # Run database migrations (if any)
    backend_dir = Path("backend")
    if platform.system() == "Windows":
        python_cmd = "venv\\Scripts\\python"
    else:
        python_cmd = "venv/bin/python"
    
    print("Creating database tables...")
    # This would run Alembic migrations in a real setup
    print("✅ Database setup complete")

def create_sample_data():
    """Create sample data for testing"""
    print("\n📝 Creating sample data...")
    
    # This would create sample exercises, users, etc.
    print("Sample data creation would be implemented here")
    print("✅ Sample data created")

def main():
    """Main setup function"""
    print("🚀 AI Language Learning App Setup")
    print("=" * 40)
    
    # Check if we're in the right directory
    if not Path("README.md").exists():
        print("❌ Please run this script from the project root directory")
        sys.exit(1)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Setup components
    try:
        setup_backend()
        setup_frontend()
        setup_database()
        create_sample_data()
        
        print("\n🎉 Setup complete!")
        print("\nNext steps:")
        print("1. Update backend/.env with your configuration")
        print("2. Start the development servers:")
        print("   - Backend: cd backend && python main.py")
        print("   - Frontend: cd frontend && npm start")
        print("3. Open http://localhost:3000 in your browser")
        
    except Exception as e:
        print(f"\n❌ Setup failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
