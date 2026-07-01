//Event Handler for keyboard navigation

console.log('[EVENT] event.js file started loading');

const EventHandler = {
    handleDropdownKeydown(event, dropdown) {
        const items = dropdown.element.querySelectorAll('.autocomplete-item');
        //Hndle two key Tab for select the suggestion and the other for ignore
        switch(event.key) {
               //handle the arrow down key
            case 'ArrowDown':
                event.preventDefault();
                if (dropdown.selectedIndex < items.length - 1) {
                    dropdown.selectedIndex++;
                }   
                EventHandler.updateHighlight(dropdown);
                break;
                //handle the arrow up key
            case 'ArrowUp':
                event.preventDefault(); 
                if (dropdown.selectedIndex > 0) {
                    dropdown.selectedIndex--;
                }
                EventHandler.updateHighlight(dropdown);
                break;

                //Handling tap key for select the suggestion
            case 'Tab':
                if (dropdown.selectedIndex >= 0 && items[dropdown.selectedIndex]) {
                    event.preventDefault();
                    const suggestion = items[dropdown.selectedIndex].textContent;
                    dropdown.selectItem(suggestion);
                }
                break;
                //Handling scape key for hide the suggestion
            case 'Escape':
                dropdown.hide();
                break;
        }
    },
    
    updateHighlight(dropdown) {
        const items = dropdown.element.querySelectorAll('.autocomplete-item');
        items.forEach((item, index) => {
            if (index === dropdown.selectedIndex) {
                item.style.backgroundColor = '#4CAF50';
                item.style.color = 'white';
            } else {
                item.style.backgroundColor = 'white';
                item.style.color = 'black';
            }
        });
    }
};

console.log('[EVENT] EventHandler object created and ready');
console.log('[EVENT] event.js file finished loading');