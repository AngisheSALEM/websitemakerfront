#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script pour imbriquer toutes les classes CSS du Canevas dans .canevas-container
"""

import re

# Lire le fichier CSS
with open('src/components/User/Canevas/Canevas.css', 'r', encoding='utf-8') as f:
    content = f.read()

# Liste des classes à NE PAS modifier (déjà préfixées ou spéciales)
skip_patterns = [
    r'\.canevas-container',  # Déjà préfixé
    r'@keyframes',           # Animations
    r'@media',               # Media queries
    r'@import',              # Imports
]

def should_skip(line):
    """Vérifie si la ligne doit être ignorée"""
    for pattern in skip_patterns:
        if re.search(pattern, line):
            return True
    return False

def nest_class(match):
    """Imbrique une classe dans .canevas-container"""
    selector = match.group(0)
    
    # Si déjà imbriqué, ne rien faire
    if '.canevas-container' in selector:
        return selector
    
    # Si c'est une pseudo-classe ou pseudo-élément sur canevas-container
    if selector.startswith('.canevas-container:') or selector.startswith('.canevas-container::'):
        return selector
    
    # Imbriquer la classe
    return f'.canevas-container {selector}'

# Pattern pour détecter les sélecteurs de classe
# Capture les classes au début d'une ligne (avec espaces optionnels)
class_pattern = re.compile(r'^(\s*)(\.[\w-]+(?:::?[\w-]+)?(?:\s*,\s*\.[\w-]+(?:::?[\w-]+)?)*)\s*\{', re.MULTILINE)

lines = content.split('\n')
result_lines = []

for i, line in enumerate(lines):
    # Ignorer les lignes spéciales
    if should_skip(line):
        result_lines.append(line)
        continue
    
    # Détecter les sélecteurs de classe
    match = class_pattern.match(line)
    if match:
        indent = match.group(1)
        selectors = match.group(2)
        
        # Si déjà imbriqué, ne rien faire
        if '.canevas-container' in selectors:
            result_lines.append(line)
            continue
        
        # Séparer les sélecteurs multiples (séparés par des virgules)
        selector_list = [s.strip() for s in selectors.split(',')]
        
        # Imbriquer chaque sélecteur
        nested_selectors = []
        for sel in selector_list:
            if sel.startswith('.'):
                nested_selectors.append(f'.canevas-container {sel}')
            else:
                nested_selectors.append(sel)
        
        # Reconstruire la ligne
        new_line = f"{indent}{', '.join(nested_selectors)} {{"
        result_lines.append(new_line)
    else:
        result_lines.append(line)

# Écrire le résultat
output = '\n'.join(result_lines)

with open('src/components/User/Canevas/Canevas.css', 'w', encoding='utf-8') as f:
    f.write(output)

print("✅ Imbrication terminée !")
print(f"📝 {len(result_lines)} lignes traitées")
