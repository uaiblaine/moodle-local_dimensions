<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Event observers definition.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$observers = [
    [
        'eventname' => \core\event\competency_created::class,
        'callback' => \local_dimensions\observer::class . '::competency_created',
    ],
    [
        'eventname' => \core\event\competency_updated::class,
        'callback' => \local_dimensions\observer::class . '::competency_updated',
    ],
    [
        'eventname' => \core\event\competency_deleted::class,
        'callback' => \local_dimensions\observer::class . '::competency_deleted',
    ],
    [
        'eventname' => \core\event\competency_template_created::class,
        'callback' => \local_dimensions\observer::class . '::template_created',
    ],
    [
        'eventname' => \core\event\competency_template_updated::class,
        'callback' => \local_dimensions\observer::class . '::template_updated',
    ],
    [
        'eventname' => \core\event\competency_template_deleted::class,
        'callback' => \local_dimensions\observer::class . '::template_deleted',
    ],
    [
        'eventname' => \core\event\competency_user_competency_rated::class,
        'callback' => \local_dimensions\observer::class . '::user_competency_rated',
    ],
    [
        'eventname' => \core\event\competency_user_competency_rated_in_plan::class,
        'callback' => \local_dimensions\observer::class . '::user_competency_rated_in_plan',
    ],
    [
        'eventname' => \core\event\competency_evidence_created::class,
        'callback' => \local_dimensions\observer::class . '::evidence_created',
    ],
    [
        'eventname' => \core_customfield\event\field_created::class,
        'callback' => \local_dimensions\observer::class . '::customfield_changed',
    ],
    [
        'eventname' => \core_customfield\event\field_updated::class,
        'callback' => \local_dimensions\observer::class . '::customfield_changed',
    ],
    [
        'eventname' => \core_customfield\event\field_deleted::class,
        'callback' => \local_dimensions\observer::class . '::customfield_changed',
    ],
    [
        'eventname' => \core_customfield\event\category_deleted::class,
        'callback' => \local_dimensions\observer::class . '::customfield_changed',
    ],
];
