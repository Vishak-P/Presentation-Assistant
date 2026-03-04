"""
Routes package initializer.

Avoid importing submodules here to prevent side-effects at package import time
(for example heavy ML/audio libraries in `utils` imported by `user` routes).

Import individual blueprints directly where needed (e.g. in app.create_app()).
"""

# Intentionally left minimal to allow lazy imports of route modules
