/*!
* Start Bootstrap - Freelancer v7.0.7 (https://startbootstrap.com/theme/freelancer)
* Copyright 2013-2023 Start Bootstrap
* Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-freelancer/blob/master/LICENSE)
*/
//
// Scripts
// 

window.addEventListener('DOMContentLoaded', event => {

    // Navbar shrink function
    var navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector('#mainNav');
        if (!navbarCollapsible) {
            return;
        }
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove('navbar-shrink')
        } else {
            navbarCollapsible.classList.add('navbar-shrink')
        }

    };

    // Shrink the navbar 
    navbarShrink();

    // Shrink the navbar when page is scrolled
    document.addEventListener('scroll', navbarShrink);

    // Mark the nav link of the section being read. Replaces Bootstrap 5.2 ScrollSpy,
    // which can lose the active link after jumps and when content loads late.
    const navLinks = Array.from(document.querySelectorAll('#mainNav .nav-link[href^="#"]'));
    const markCurrent = () => {
        const line = window.innerHeight * 0.3;
        const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        let current = null;
        for (const link of navLinks) {
            const section = document.querySelector(link.getAttribute('href'));
            if (section && (atEnd || section.getBoundingClientRect().top <= line)) current = link;
        }
        for (const link of navLinks) {
            link.classList.toggle('active', link === current);
            if (link === current) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        }
    };
    if (navLinks.length) {
        markCurrent();
        document.addEventListener('scroll', markCurrent, { passive: true });
        window.addEventListener('resize', markCurrent);
    }

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

});
