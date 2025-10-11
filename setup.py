"""Setup configuration for syzychat."""

from setuptools import setup, find_packages

with open("README.md", "r", encoding="utf-8") as fh:
    long_description = fh.read()

setup(
    name="syzychat",
    version="0.1.0",
    author="Syzygyx",
    description="A secure chat library with OpenRouter and Google OAuth integration",
    long_description=long_description,
    long_description_content_type="text/markdown",
    url="https://github.com/Syzygyx/syzychat",
    packages=find_packages(),
    classifiers=[
        "Development Status :: 3 - Alpha",
        "Intended Audience :: Developers",
        "Topic :: Software Development :: Libraries :: Python Modules",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.7",
        "Programming Language :: Python :: 3.8",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
        "Programming Language :: Python :: 3.11",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
    ],
    python_requires=">=3.7",
    install_requires=[
        # No required dependencies - python-dotenv is optional
    ],
    extras_require={
        "dev": [
            "python-dotenv>=0.19.0",
            "pytest>=7.0.0",
            "pytest-cov>=3.0.0",
        ],
    },
)
